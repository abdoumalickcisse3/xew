import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { LiveVoice, type Phase, type Utterance } from '../live-voice';
import type { OpenSound } from '../sound-types';

class FakeSocket {
  static OPEN = 1;
  static all: FakeSocket[] = [];
  readyState = 1;
  sent: Record<string, any>[] = [];
  onopen?: () => void;
  onmessage?: (e: { data: string }) => Promise<void>;
  onclose?: () => void;
  constructor(readonly url: string) { FakeSocket.all.push(this); }
  send(s: string) { this.sent.push(JSON.parse(s)); }
  close() { this.readyState = 3; this.onclose?.(); }
  receive(m: object) { return this.onmessage!({ data: JSON.stringify(m) }); }
}
const openSound = async () => ({ now: () => 0, play: () => () => undefined, close: () => undefined });

const phases: Phase[] = [];
let utterances: Utterance[] = [];
const onTool = vi.fn(async () => ({ resultat: 'ok' }));
const reconnect = vi.fn(async () => ({ token: 'deux', model: 'm' }));
const onLost = vi.fn();
const say = (s: FakeSocket, text: string) => s.receive({ serverContent: { outputTranscription: { text } } });

async function started() {
  const voice = new LiveVoice({ openSound, onPhase: (p) => phases.push(p), onLevel: () => {}, onUtterances: (u) => { utterances = u; }, onTool, reconnect, onLost });
  await voice.start(async () => ({ token: 'un', model: 'm' }), '(Bonjour)', false);
  const socket = FakeSocket.all[0]!;
  socket.onopen!();
  await socket.receive({ setupComplete: {} });
  return { voice, socket };
}

beforeEach(() => {
  vi.useFakeTimers();
  reconnect.mockResolvedValue({ token: 'deux', model: 'm' });
  vi.stubGlobal('WebSocket', FakeSocket);
  FakeSocket.all = [];
  phases.length = 0;
  utterances = [];
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

test('les actions de l’IA passent par le serveur et sa réponse lui revient', async () => {
  const { socket } = await started();
  expect(socket.sent[0]).toEqual({ setup: { model: 'models/m' } });
  await socket.receive({ toolCall: { functionCalls: [{ id: '7', name: 'remplir_fiche', args: { type: 'mariage' } }] } });
  expect(onTool).toHaveBeenCalledWith({ id: '7', name: 'remplir_fiche', args: { type: 'mariage' } });
  expect(socket.sent.at(-1)).toEqual({ toolResponse: { functionResponses: [{ id: '7', name: 'remplir_fiche', response: { resultat: 'ok' } }] } });
});

test('chaque prise de parole a sa bulle', async () => {
  const { socket } = await started();
  await say(socket, 'Nanga ');
  await say(socket, 'def ?');
  await socket.receive({ serverContent: { turnComplete: true } });
  await say(socket, 'Waaw.');
  expect(utterances.map((u) => u.text)).toEqual(['Nanga def ?', 'Waaw.']);
});

test('une coupure se répare avec un nouveau jeton', async () => {
  const { socket } = await started();
  socket.close();
  await vi.advanceTimersByTimeAsync(1000);
  const second = FakeSocket.all[1]!;
  expect(second.url).toContain('access_token=deux');
  await second.receive({ setupComplete: {} });
  expect(JSON.stringify(second.sent.at(-1))).toContain('Reprends');
  expect(onLost).not.toHaveBeenCalled();
});

test('sans réseau, elle abandonne après trois essais et le dit', async () => {
  reconnect.mockRejectedValue(new Error('hors ligne'));
  const { socket } = await started();
  socket.close();
  await vi.advanceTimersByTimeAsync(10_000);
  expect(reconnect).toHaveBeenCalledTimes(3);
  expect(onLost).toHaveBeenCalledOnce();
  expect(phases.at(-1)).toBe('idle');
});

test('raccrocher ne rappelle pas', async () => {
  const { voice } = await started();
  voice.stop();
  await vi.advanceTimersByTimeAsync(10_000);
  expect(FakeSocket.all).toHaveLength(1);
});

test('quand Google annonce la fin, elle attend la fin de la phrase', async () => {
  const { socket } = await started();
  await socket.receive({ goAway: {} });
  expect(FakeSocket.all).toHaveLength(1);
  await socket.receive({ serverContent: { turnComplete: true } });
  await vi.advanceTimersByTimeAsync(2000);
  expect(FakeSocket.all).toHaveLength(2);
});

/** Un micro de téléphone : l'agent parle deux secondes, puis on regarde ce qui part chez Google. */
async function talkingWith(peakWhileSpeaking: number) {
  let now = 0;
  let hear: Parameters<OpenSound>[0];
  const voice = new LiveVoice({ openSound: async (onMicrophone) => { hear = onMicrophone; return { now: () => now, play: () => () => undefined, close: () => undefined }; }, onPhase: () => {}, onLevel: () => {}, onUtterances: () => {}, onTool, reconnect, onLost });
  await voice.start(async () => ({ token: 'un', model: 'm' }), '(Bonjour)', true);
  const socket = FakeSocket.all[0]!;
  socket.onopen!();
  const block = () => new Int16Array(640).fill(5000);
  const turn = async (at: number) => {
    now = at;
    await socket.receive({ serverContent: { modelTurn: { parts: [{ inlineData: { data: btoa('\0\x10'.repeat(48_000)) } }] } } });
    await socket.receive({ serverContent: { turnComplete: true } });
    for (let i = 1; i < 45; i++) { now = at + i * 0.04; hear!(block(), peakWhileSpeaking); }
  };
  /** Ce que Google entend d'un bloc du micro à cet instant : du son, du silence, ou rien. */
  const heardAt = (at: number) => {
    now = at;
    const before = socket.sent.length;
    hear!(block(), 0.5);
    const data = socket.sent[before]?.realtimeInput?.audio.data as string | undefined;
    return data === undefined ? 'rien' : /^A+=*$/.test(data) ? 'silence' : 'son';
  };
  return { socket, turn, heardAt };
}

test('le micro ne part pas avant que Google soit prêt', async () => {
  const { socket, heardAt } = await talkingWith(0);
  expect(heardAt(0)).toBe('rien');
  await socket.receive({ setupComplete: {} });
  expect(heardAt(1)).toBe('son');
});

test('quand le téléphone enlève l’écho, on peut couper la parole à l’agent dès sa deuxième phrase', async () => {
  const { socket, turn, heardAt } = await talkingWith(0.002);
  await socket.receive({ setupComplete: {} });
  await turn(1);
  expect(heardAt(2.9)).toBe('silence');
  expect(heardAt(4)).toBe('son');
  await turn(5);
  expect(heardAt(6)).toBe('son');
});

test('quand l’agent s’entend dans le haut-parleur, chacun parle à son tour', async () => {
  const { socket, turn, heardAt } = await talkingWith(0.3);
  await socket.receive({ setupComplete: {} });
  await turn(1);
  expect(heardAt(4)).toBe('son');
  await turn(5);
  expect(heardAt(6)).toBe('silence');
  expect(heardAt(9)).toBe('son');
});
