import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { LiveVoice, type Phase, type Utterance } from './live-voice';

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
class FakeAudio {
  state = 'running';
  currentTime = 0;
  destination = {};
  resume = async () => undefined;
  close = async () => undefined;
}

const phases: Phase[] = [];
let utterances: Utterance[] = [];
const onTool = vi.fn(async () => ({ resultat: 'ok' }));
const reconnect = vi.fn(async () => ({ token: 'deux', model: 'm' }));
const onLost = vi.fn();
const say = (s: FakeSocket, text: string) => s.receive({ serverContent: { outputTranscription: { text } } });

async function started() {
  const voice = new LiveVoice({ onPhase: (p) => phases.push(p), onLevel: () => {}, onUtterances: (u) => { utterances = u; }, onTool, reconnect, onLost });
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
  vi.stubGlobal('AudioContext', FakeAudio);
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
