import { GET, POST } from '@/app/api/speak+api';
import { sign } from '@/server/guard';
import { say, streamSpeech } from '@/server/sarvam';

jest.mock('@/server/sarvam', () => ({ say: jest.fn(), streamSpeech: jest.fn() }));

const text = 'चलिए, साथ में देखते हैं।';
const payload = { text, language: 'hi', signature: sign(text, 'hi') };
const request = (body: unknown = payload) => new Request('https://nudge.test/api/speak', {
  headers: { 'x-nudge-speech': encodeURIComponent(JSON.stringify(body)), 'x-forwarded-for': 'speech-tests' },
});

beforeEach(() => jest.clearAllMocks());

it('forwards the first audio bytes without waiting for synthesis to finish', async () => {
  let write!: ReadableStreamDefaultController<Uint8Array>;
  jest.mocked(streamSpeech).mockResolvedValue(new ReadableStream({ start: controller => { write = controller; } }));
  const incoming = request();
  const response = await GET(incoming);
  expect(streamSpeech).toHaveBeenCalledWith(text, 'hi', incoming.signal);
  expect(response.headers.get('Content-Type')).toBe('audio/mpeg');
  expect(response.headers.get('Cache-Control')).toBe('no-store');
  const reader = response.body!.getReader();
  write.enqueue(new Uint8Array([1, 2]));
  expect(await reader.read()).toEqual({ done: false, value: new Uint8Array([1, 2]) });
  write.enqueue(new Uint8Array([3]));
  write.close();
  expect((await reader.read()).value).toEqual(new Uint8Array([3]));
  expect((await reader.read()).done).toBe(true);
});

it.each([
  null,
  { ...payload, text: 'different words' },
  { ...payload, language: 'mr' },
  { ...payload, language: 'constructor' },
  { ...payload, text: 'a'.repeat(301) },
])('refuses unsigned or malformed speech before calling Sarvam: %j', async body => {
  expect((await GET(request(body))).status).toBe(400);
  expect(streamSpeech).not.toHaveBeenCalled();
});

it('refuses missing, malformed and oversized headers', async () => {
  for (const value of [null, '%ZZ', 'a'.repeat(4_001)]) {
    const headers: Record<string, string> = value === null ? {} : { 'x-nudge-speech': value };
    expect((await GET(new Request('https://nudge.test/api/speak', { headers }))).status).toBe(400);
  }
  expect(streamSpeech).not.toHaveBeenCalled();
});

it('keeps the existing POST response for older clients', async () => {
  jest.mocked(say).mockResolvedValue(Buffer.from([1, 2, 3]));
  const response = await POST(new Request('https://nudge.test/api/speak', {
    method: 'POST', body: JSON.stringify(payload), headers: { 'x-forwarded-for': 'post-tests' },
  }));
  expect(response.status).toBe(200);
  expect([...new Uint8Array(await response.arrayBuffer())]).toEqual([1, 2, 3]);
});

it('does not expose provider failure details', async () => {
  jest.mocked(streamSpeech).mockRejectedValue(new Error('private provider details'));
  const response = await GET(request());
  expect(response.status).toBe(502);
  expect(await response.text()).toBe('');
});
