import { POST as ask } from '@/app/api/ask+api';
import { POST as guide } from '@/app/api/guide+api';
import { GET as stream, POST as speak } from '@/app/api/speak+api';
import { sign } from '@/server/guard';
import { readContext } from '@/server/read-context';
import { answer, hear, say, streamSpeech, understand } from '@/server/sarvam';

jest.mock('@/server/sarvam', () => ({
  answer: jest.fn(), hear: jest.fn(), understand: jest.fn(), say: jest.fn(), streamSpeech: jest.fn(),
}));

const context = { recipeId: 'bus', variationId: 'plain', language: 'en', today: '2026-12-25', screen: 'bus', choices: { date: 1, bus: 'neela' } };
const text = 'Tap Continue.';
const headers = (address: string) => ({ 'x-forwarded-for': address });
const guidance = (address: string) => guide(new Request('https://nudge.test/api/guide', {
  method: 'POST', headers: headers(address), body: JSON.stringify({ context, clip: 'bus/bus/says/neela' }),
}));
const question = (address: string) => {
  const body = new FormData();
  body.append('audio', new Blob(['recording'], { type: 'audio/mp4' }), 'question.m4a');
  body.append('context', JSON.stringify(context));
  return ask(new Request('https://nudge.test/api/ask', { method: 'POST', headers: headers(address), body }));
};
const playback = (address: string, payload: unknown, method: 'GET' | 'POST') => method === 'GET'
  ? stream(new Request('https://nudge.test/api/speak', {
    headers: { ...headers(address), 'x-nudge-speech': encodeURIComponent(JSON.stringify(payload)) },
  }))
  : speak(new Request('https://nudge.test/api/speak', {
    method: 'POST', headers: headers(address), body: JSON.stringify(payload),
  }));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(answer).mockResolvedValue(text);
  jest.mocked(hear).mockResolvedValue('Which button?');
  jest.mocked(understand).mockResolvedValue('question');
  jest.mocked(say).mockResolvedValue(Buffer.from([1]));
  jest.mocked(streamSpeech).mockImplementation(async () => new ReadableStream({ start: controller => controller.close() }));
});

it.each(['GET', 'POST'] as const)('keeps questions available after automatic guidance and its %s playback reach their limit', async method => {
  const address = `guidance-full-${method}`;
  let lastGuide;
  for (let i = 0; i < 6; i++) {
    const response = await guidance(address);
    expect(response.status).toBe(200);
    lastGuide = { ...await response.json(), language: 'en' };
    expect((await playback(address, lastGuide, method)).status).toBe(200);
  }
  expect((await guidance(address)).status).toBe(429);
  expect((await playback(address, lastGuide, method)).status).toBe(429);
  const response = await question(address);
  expect(response.status).toBe(200);
  const reply = await response.json();
  expect(reply.kind).toBe('answer');
  expect((await playback(address, { ...reply, language: 'en' }, method)).status).toBe(200);
  expect(readContext(JSON.stringify({ ...context, lastSaid: { text: lastGuide.text, signature: lastGuide.signature } }))?.lastSaid).toBe(text);
});

it('keeps questions available after failed automatic reactions exhaust their allowance', async () => {
  jest.mocked(answer).mockRejectedValue(new Error('unavailable'));
  for (let i = 0; i < 12; i++) expect((await guidance('failed-guidance')).status).toBe(204);
  expect((await guidance('failed-guidance')).status).toBe(429);
  jest.mocked(answer).mockResolvedValue(text);
  expect((await question('failed-guidance')).status).toBe(200);
});

it.each(['GET', 'POST'] as const)('uses the server-signed allowance for %s regardless of a client purpose field', async method => {
  const address = `question-full-${method}`;
  const payload = { text, language: 'en', signature: sign(text, 'en'), purpose: 'guide' };
  for (let i = 0; i < 24; i++) expect((await playback(address, payload, method)).status).toBe(200);
  expect((await playback(address, payload, method)).status).toBe(429);
  const response = await guidance(address);
  expect(response.status).toBe(200);
  expect((await playback(address, { ...await response.json(), language: 'en', purpose: 'question' }, method)).status).toBe(200);
});
