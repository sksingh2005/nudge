import { POST } from '@/app/api/ask+api';
import { deliveryNotes, matchNote } from '@/companion/delivery-note';
import { electricity } from '@/recipe/purchases';

it('recognises the practice lines in all three languages and declines other speech', () => {
  for (const [key, lines] of Object.entries(deliveryNotes)) {
    for (const line of Object.values(lines)) expect(matchNote(line)).toBe(key);
  }
  for (const other of ['Please do not ring the bell.', 'Which address?', 'घंटी मत बजाना', 'Ring the bell 123', '', null]) {
    expect(matchNote(other)).toBeNull();
  }
});

it('shows the prepared bill in every language, even offline', () => {
  const step = electricity.steps.find(step => step.id === 'consumer');
  if (step?.kind !== 'choose' || !step.sample) throw Error('Missing practice bill');
  for (const line of Object.values(step.sample.value)) expect(line).toMatch(/81.*₹640.*31/s);
});

function submit(screen: string) {
  const form = new FormData();
  form.append('purpose', 'delivery-note');
  form.append('audio', new Blob(['test']), 'note');
  form.append('context', JSON.stringify({ recipeId: 'food', variationId: 'plain', language: 'en',
    today: '2026-12-27', screen, choices: {} }));
  return POST(new Request('http://nudge.test/api/ask', { method: 'POST', body: form }));
}

it('accepts only an explicit delivery note, returns only a choice, and handles downtime', async () => {
  const original = process.env.SARVAM_API_KEY;
  process.env.SARVAM_API_KEY = 'test';
  const api = jest.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(Response.json({ text: 'Please ring the bell.', transcript: 'private', degraded: null }))
    .mockResolvedValueOnce(new Response(null, { status: 503 }));
  try {
    expect((await submit('method')).status).toBe(400);
    expect(api).not.toHaveBeenCalled();
    const response = await submit('delivery');
    expect(await response.json()).toEqual({ note: 'bell' });
    expect(api.mock.calls[0][0]).toBe('https://api.sarvam.ai/v2/dictate');
    expect(await (await submit('delivery')).json()).toEqual({ note: null });
    expect(api).toHaveBeenCalledTimes(2);
  } finally {
    api.mockRestore();
    if (original === undefined) delete process.env.SARVAM_API_KEY;
    else process.env.SARVAM_API_KEY = original;
  }
});
