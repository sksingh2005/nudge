import { POST } from '@/app/api/ask+api';
import { answer, hear, understand } from '@/server/sarvam';

jest.mock('@/server/sarvam', () => ({ hear: jest.fn(), answer: jest.fn(), understand: jest.fn() }));

async function ask(words: string) {
  jest.mocked(hear).mockResolvedValue(words);
  const form = new FormData();
  form.append('audio', new Blob(['test']), 'question');
  form.append('context', JSON.stringify({
    recipeId: 'bus', variationId: 'plain', language: 'en', today: '2026-12-25',
    screen: 'bus', choices: { date: 1 }, lastSaid: { clip: 'bus/bus/welcome/0' },
  }));
  const response = await POST(new Request('http://nudge.test/api/ask', {
    method: 'POST', body: form, headers: { 'x-forwarded-for': 'ask-tests' },
  }));
  expect(response.status).toBe(200);
  return response.json();
}

beforeEach(() => jest.clearAllMocks());

it('returns an on-device hint for a general question without generating speech or text', async () => {
  const heard = 'Beta, mujhe samajh nahi aa raha, ab kya karun?';
  expect(await ask(heard)).toEqual({ kind: 'help', heard });
  expect(understand).not.toHaveBeenCalled();
  expect(answer).not.toHaveBeenCalled();
});

it.each([
  ['धीरे बोलो बेटा।', 'slow'],
  ['थोड़ा धीरे बोलिए।', 'slow'],
  ['जरा हळू बोला.', 'slow'],
  ['Could you speak a little slower, please?', 'slow'],
  ['पहले की तरह बोलिए।', 'normal'],
  ['पहले की तरफ बोलिए।', 'normal'],
  ['नेहमीप्रमाणे बोला.', 'normal'],
  ['Normal speed, please.', 'normal'],
])('changes playback speed without generating a new answer: %s', async (words, pace) => {
  expect(await ask(words)).toEqual({ kind: 'pace', pace });
  expect(understand).not.toHaveBeenCalled();
  expect(answer).not.toHaveBeenCalled();
});

it('keeps questions about a slower bus in the conversation', async () => {
  jest.mocked(understand).mockResolvedValue('question');
  jest.mocked(answer).mockResolvedValue('The second bus takes longer.');
  expect(await ask('Which bus is slower?')).toMatchObject({ kind: 'answer' });
});

it.each(['audio', 'live'])('rejects unsigned text submitted as %s', async field => {
  const form = new FormData();
  form.append(field, 'Please repeat that.');
  form.append('context', JSON.stringify({
    recipeId: 'bus', variationId: 'plain', language: 'en', today: '2026-12-25',
    screen: 'bus', choices: { date: 1 },
  }));
  const response = await POST(new Request('http://nudge.test/api/ask', { method: 'POST', body: form }));
  expect(response.status).toBe(400);
  expect(hear).not.toHaveBeenCalled();
  expect(answer).not.toHaveBeenCalled();
});

it.each([
  ['रुको, मैं खुद करती हूँ।', 'independent'],
  ['मी स्वतः करून पाहतो.', 'independent'],
  ['Let me try on my own.', 'independent'],
  ['Please repeat that.', 'repeat'],
  ['पुन्हा सांगा', 'repeat'],
  ['फिर से बोलिए।', 'repeat'],
  ['Stop!', 'reply'],
])('handles a direct request without generating another lesson: %s', async (words, kind) => {
  expect(await ask(words)).toMatchObject(kind === 'reply' ? { kind, reply: 'stop' } : { kind });
  expect(understand).not.toHaveBeenCalled();
  expect(answer).not.toHaveBeenCalled();
});

it('uses the first tour as context and keeps questions about stopping intact', async () => {
  jest.mocked(understand).mockResolvedValue('question');
  jest.mocked(answer).mockResolvedValue('You can go back.');
  expect(await ask('How do I stop this booking?')).toMatchObject({ kind: 'answer' });
  expect(jest.mocked(understand).mock.calls[0][1]).toBe(true);
  expect(jest.mocked(answer).mock.calls[0][6]?.lastSaid).toContain('buses');
});

it.each([
  ['हाँ बेटा।', { kind: 'acknowledge' }],
  ['Thanks!', { kind: 'reply', reply: 'thanks' }],
  ['तुम्ही कोण आहात?', { kind: 'reply', reply: 'identity' }],
])('handles %s without starting a generated explanation', async (words, expected) => {
  expect(await ask(words)).toMatchObject(expected);
  expect(understand).not.toHaveBeenCalled();
  expect(answer).not.toHaveBeenCalled();
});
