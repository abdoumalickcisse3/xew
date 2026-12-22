// La voix en direct entre le téléphone et l'IA. Ce fichier transporte du son et des messages : il ne décide de rien.
import { fromBase64, MICROPHONE_RATE, toBase64 } from './pcm';
import type { OpenSound, Sound } from './sound-types';

const URL_LIVE = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained';
const HEARD = 0.04;
const MAX_RECONNECTIONS = 3;
/** Le son met un instant à revenir du haut-parleur au micro. */
const ECHO_TAIL = 0.35;
const ECHO_LEVEL = 0.015;

export type Phase = 'idle' | 'connecting' | 'listening' | 'speaking';
export type Utterance = { id: number; who: 'agent' | 'person'; text: string; sound: Int16Array[]; rate: number };
export type ToolCall = { id: string; name: string; args?: Record<string, unknown> };
export type Connection = { token: string; model: string };

type Events = {
  openSound: OpenSound;
  onPhase: (phase: Phase) => void;
  onLevel: (level: number) => void;
  onUtterances: (utterances: Utterance[]) => void;
  onTool: (call: ToolCall) => Promise<Record<string, unknown>>;
  /** Redonne un jeton après une coupure. */
  reconnect: () => Promise<Connection>;
  onLost: () => void;
};

type ServerMessage = {
  setupComplete?: object;
  goAway?: object;
  serverContent?: {
    interrupted?: boolean;
    turnComplete?: boolean;
    inputTranscription?: { text?: string };
    outputTranscription?: { text?: string };
    modelTurn?: { parts?: { inlineData?: { data: string } }[] };
  };
  toolCall?: { functionCalls: ToolCall[] };
};

export const seconds = (u: Utterance) => u.sound.reduce((n, block) => n + block.length, 0) / u.rate;

export class LiveVoice {
  private sound?: Sound;
  private socket?: WebSocket;
  private playing = new Set<() => void>();
  private playUntil = 0;
  private utterances: Utterance[] = [];
  private heard: Int16Array[] = [];
  private nextId = 0;
  private turnClosed = false;
  private failures = 0;
  private muted = false;
  private ready = false;
  /** Pendant que l'agent parle : les blocs du micro reçus, et ceux où l'on entend du son. */
  private echo = { blocks: 0, loud: 0 };
  /** La fin de sa première phrase. */
  private testUntil?: number;
  private stopped = false;
  private finishing = false;
  private onTurnEnd?: () => void;

  constructor(private readonly events: Events) {}

  async start(connect: () => Promise<Connection>, firstMessage: string, withMicrophone: boolean) {
    this.events.onPhase('connecting');
    this.sound = await this.events.openSound(withMicrophone ? (pcm, peak) => this.hear(pcm, peak) : undefined);
    if (this.stopped) return this.sound.close();
    this.open(await connect(), firstMessage);
  }

  say(text: string) {
    this.send({ clientContent: { turns: [{ role: 'user', parts: [{ text }] }], turnComplete: true } });
  }

  type(text: string) {
    this.add('person', text);
    this.say(text);
  }

  /** Laisse l'agent finir sa phrase, puis ferme. */
  finish() {
    this.finishing = true;
  }

  stop() {
    if (this.stopped) return;
    this.stopped = true;
    this.socket?.close();
    this.silence();
    this.sound?.close();
    this.events.onPhase('idle');
  }

  private hear(pcm: Int16Array<ArrayBuffer>, peak: number) {
    if (this.muted || !this.ready) return;
    const speaking = this.playUntil > 0 && this.sound!.now() < this.playUntil + ECHO_TAIL;
    this.events.onLevel(speaking ? 0 : peak);
    if (speaking && !this.canInterrupt(peak)) {
      // Du silence, pour que Google garde le rythme sans entendre l'agent.
      pcm = new Int16Array(pcm.length);
      peak = 0;
    }
    // On garde au plus 30 secondes, à partir du premier mot.
    if ((this.heard.length || peak > HEARD) && this.heard.length < 750) this.heard.push(pcm);
    this.send({ realtimeInput: { audio: { data: toBase64(pcm), mimeType: `audio/pcm;rate=${MICROPHONE_RATE}` } } });
  }

  /**
   * Le micro reste ouvert pendant que l'agent parle, pour qu'on puisse lui couper la parole. Mais un simulateur, une tablette
   * ou un haut-parleur trop fort lui renvoie sa propre voix : il croit qu'on lui parle, s'arrête et recommence.
   * Sa première phrase sert donc d'essai, micro fermé. S'il s'y entend, chacun parle à son tour jusqu'à la fin.
   */
  private canInterrupt(peak: number) {
    const tested = this.testUntil !== undefined && this.sound!.now() > this.testUntil;
    if (!tested || this.hearsItself) {
      this.echo.blocks++;
      if (peak > ECHO_LEVEL) this.echo.loud++;
    }
    return tested && !this.hearsItself;
  }

  private get hearsItself() {
    return this.echo.loud > this.echo.blocks * 0.2;
  }

  private open({ token, model }: Connection, firstMessage: string) {
    if (this.stopped) return;
    this.ready = false;
    const socket = (this.socket = new WebSocket(`${URL_LIVE}?access_token=${encodeURIComponent(token)}`));
    // Google répond en binaire, que React Native ne sait pas relire sous sa forme par défaut.
    socket.binaryType = 'arraybuffer';
    let leaving = false;
    // La consigne est dans le jeton : seul le modèle est répété ici.
    socket.onopen = () => socket.send(JSON.stringify({ setup: { model: `models/${model}` } }));
    socket.onmessage = async (e) => {
      const message: ServerMessage = JSON.parse(typeof e.data === 'string' ? e.data : new TextDecoder().decode(e.data));
      if (this.socket !== socket || this.stopped) return;
      if (message.setupComplete) {
        this.failures = 0;
        this.ready = true;
        this.say(firstMessage);
      }
      // Google prévient avant de fermer une connexion trop longue : on part à la fin de la phrase.
      if (message.goAway && !leaving) {
        leaving = true;
        this.onTurnEnd = () => socket.close();
      }
      await this.receive(message);
    };
    socket.onclose = () => {
      if (this.socket === socket && !this.stopped) void this.recover();
    };
  }

  private async recover(): Promise<void> {
    this.onTurnEnd = undefined;
    if (this.finishing) return this.stop();
    if (++this.failures > MAX_RECONNECTIONS) return this.lose();
    this.events.onPhase('connecting');
    await new Promise((ok) => setTimeout(ok, this.failures * 700));
    if (this.stopped) return;
    try {
      this.open(await this.events.reconnect(), '(La connexion a été coupée un instant. Reprends là où vous en étiez, sans saluer de nouveau.)');
    } catch {
      return this.recover();
    }
  }

  private lose() {
    this.stop();
    this.events.onLost();
  }

  private async receive({ serverContent: content, toolCall }: ServerMessage) {
    if (content) {
      if (content.interrupted) this.silence();
      if (content.inputTranscription?.text) this.add('person', content.inputTranscription.text);
      if (content.outputTranscription?.text) this.add('agent', content.outputTranscription.text);
      for (const part of content.modelTurn?.parts ?? []) if (part.inlineData) this.speak(fromBase64(part.inlineData.data));
      if (content.turnComplete) this.endTurn();
    }
    if (toolCall) {
      const socket = this.socket;
      const functionResponses = [];
      for (const call of toolCall.functionCalls) {
        const response = await this.events.onTool(call).catch(() => ({ erreur: 'Problème technique. Excuse-toi et demande de répéter.' }));
        functionResponses.push({ id: call.id, name: call.name, response });
      }
      if (this.socket === socket) this.send({ toolResponse: { functionResponses } });
    }
  }

  private endTurn() {
    this.turnClosed = true;
    if (this.playUntil) this.testUntil ??= this.playUntil + ECHO_TAIL;
    const wait = Math.max(0, this.playUntil - (this.sound?.now() ?? 0)) * 1000 + 300;
    const then = this.finishing ? () => this.stop() : this.onTurnEnd;
    this.onTurnEnd = undefined;
    if (then) setTimeout(then, wait);
    else if (!this.playing.size) this.events.onPhase('listening');
  }

  private speak(pcm: Int16Array) {
    this.attach('agent', pcm);
    this.events.onPhase('speaking');
    this.playUntil = Math.max(this.playUntil, this.sound!.now() + 0.05);
    this.play(pcm, 24_000, this.playUntil, () => !this.playing.size && !this.stopped && this.events.onPhase('listening'));
    this.playUntil += pcm.length / 24_000;
  }

  private play(pcm: Int16Array, rate: number, at: number, ended: () => void) {
    const stop = this.sound!.play(pcm, rate, at, () => {
      // Un bloc arrêté exprès a déjà quitté la liste.
      if (this.playing.delete(stop)) ended();
    });
    this.playing.add(stop);
  }

  /** Réécoute une bulle. Le micro se tait pendant ce temps, sinon l'agent s'entendrait lui-même. */
  replay(u: Utterance) {
    if (!this.sound || this.stopped || !u.sound.length || this.playing.size) return;
    this.muted = true;
    let at = this.sound.now() + 0.05;
    for (const block of u.sound) {
      this.play(block, u.rate, at, () => { if (!this.playing.size) this.muted = false; });
      at += block.length / u.rate;
    }
  }

  private silence() {
    const stops = [...this.playing];
    this.playing.clear();
    for (const stop of stops) stop();
    this.playUntil = 0;
    this.muted = false;
  }

  private add(who: Utterance['who'], text: string) {
    this.current(who).text += text;
    this.publish();
  }

  private attach(who: Utterance['who'], pcm: Int16Array) {
    this.current(who).sound.push(pcm);
    this.publish();
  }

  private current(who: Utterance['who']): Utterance {
    const last = this.utterances.at(-1);
    if (last?.who === who && !(who === 'agent' && this.turnClosed)) return last;
    this.turnClosed = false;
    // L'agent répond : ce que le micro a gardé devient la bulle de la personne.
    if (who === 'agent') {
      if (last?.who === 'person') last.sound = this.heard;
      this.heard = [];
    }
    const next: Utterance = { id: this.nextId++, who, text: '', sound: [], rate: who === 'agent' ? 24_000 : MICROPHONE_RATE };
    this.utterances = [...this.utterances.slice(-5), next];
    return next;
  }

  private publish() {
    this.events.onUtterances([...this.utterances]);
  }

  private send(message: object) {
    if (this.socket?.readyState === WebSocket.OPEN) this.socket.send(JSON.stringify(message));
  }
}
