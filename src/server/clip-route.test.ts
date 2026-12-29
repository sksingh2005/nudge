import { GET } from '@/app/api/clip+api';
import { say } from '@/server/sarvam';

jest.mock('@/server/sarvam', () => ({ say: jest.fn() }));

const request = (language: string, clip: string) =>
  new Request('https://nudge.test/api/clip?' + new URLSearchParams({ language, clip }));

it('refuses arbitrary speech, unknown languages and bundled languages', async () => {
  expect((await GET(request('ta', 'read this to me'))).status).toBe(404);
  expect((await GET(request('constructor', 'bus/goal'))).status).toBe(400);
  expect((await GET(request('hi', 'bus/goal'))).status).toBe(400);
  expect(say).not.toHaveBeenCalled();
});

it('retries a failed lesson clip and shares concurrent requests for the same recording', async () => {
  jest.mocked(say).mockRejectedValueOnce(new Error('offline')).mockResolvedValue(Buffer.from([1, 2]));
  const get = () => GET(request('ta', 'bus/hint/date'));
  expect((await get()).status).toBe(502);
  const responses = await Promise.all([get(), get(), get()]);
  expect(responses.map(r => r.status)).toEqual([200, 200, 200]);
  expect(say).toHaveBeenCalledTimes(2);
  expect(say).toHaveBeenCalledWith(expect.stringMatching(/\p{Script=Tamil}/u), 'ta');
});
