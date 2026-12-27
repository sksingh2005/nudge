import { createHmac } from 'node:crypto';
import { verifiedTranscript } from '@/server/live';

jest.mock('@/audio/sound-file', () => ({ keepQuestion: () => 'fallback.wav' }));

const original = global.WebSocket;
const previous = process.env.EXPO_PUBLIC_VOICE_RELAY;
const key = process.env.SARVAM_API_KEY;
class Socket {
  static latest: Socket;
  send = jest.fn();
  close = jest.fn();
  onmessage?: (event: { data: string }) => void;
  onerror?: () => void;
  constructor() { Socket.latest = this; }
  receive(value: object) { this.onmessage?.({ data: JSON.stringify(value) }); }
}
beforeEach(() => {
  process.env.EXPO_PUBLIC_VOICE_RELAY = 'wss://test.invalid';
  global.WebSocket = Socket as unknown as typeof WebSocket;
  process.env.SARVAM_API_KEY = 'test-only';
  jest.resetModules();
});
afterEach(() => {
  global.WebSocket = original;
  if (previous === undefined) delete process.env.EXPO_PUBLIC_VOICE_RELAY;
  else process.env.EXPO_PUBLIC_VOICE_RELAY = previous;
  if (key === undefined) delete process.env.SARVAM_API_KEY;
  else process.env.SARVAM_API_KEY = key;
});

function setup() {
  const { LiveTurn } = jest.requireActual<typeof import('./live')>('./live');
  const partial = jest.fn();
  const turn = new LiveTurn('en', partial);
  for (let i = 0; i < 25; i++) turn.push(new Uint8Array(3200));
  turn.start();
  return { turn, partial, socket: Socket.latest };
}

it('sends only the last second before speech and waits for the signed final', async () => {
  const { turn, partial, socket } = setup();
  expect(socket.send).not.toHaveBeenCalled();
  socket.receive({ ready: true });
  expect(socket.send).toHaveBeenCalledTimes(10);
  socket.receive({ partial: 'How do I' });
  expect(partial).toHaveBeenCalledWith('How do I');
  const result = turn.finish(new AbortController().signal);
  expect(socket.send).toHaveBeenLastCalledWith('end');
  const text = 'How do I change this?';
  const expires = Date.now() + 15000;
  const signature = createHmac('sha256','nudge-live:test-only')
    .update(JSON.stringify(['en', expires, text])).digest('base64url');
  const live = JSON.stringify({ text, expires, signature });
  socket.receive({ text, expires, signature });
  expect(await result).toEqual({ live });
  expect(verifiedTranscript(live, 'en')).toBe(text);
  expect(verifiedTranscript(live.replace('change','pay'), 'en')).toBeNull();
  expect(verifiedTranscript(live, 'hi')).toBeNull();
  expect(verifiedTranscript(live, 'en', expires + 1)).toBeNull();
});

it('cancels pending speech without sending a fallback or late caption', async () => {
  const { turn, partial, socket } = setup();
  const controller = new AbortController();
  const result = turn.finish(controller.signal);
  controller.abort();
  socket.receive({ partial: 'stale' });
  expect(await result).toBeNull();
  expect(socket.close).toHaveBeenCalled();
  expect(partial).not.toHaveBeenCalled();
});

it('falls back to the same question when the connection fails', async () => {
  const { turn, socket } = setup();
  socket.onerror?.();
  expect(await turn.finish(new AbortController().signal)).toBe('fallback.wav');
  const { wav } = jest.requireActual<typeof import('./live')>('./live');
  const file = wav([new Uint8Array([10,20]), new Uint8Array([30,40])]);
  expect(new DataView(file.buffer).getUint32(24,true)).toBe(16000);
  expect([...file.slice(44)]).toEqual([10,20,30,40]);
});
