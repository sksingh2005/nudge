import { createHmac, timingSafeEqual } from 'node:crypto';

/** Signs an answer, so that /api/speak cannot be used to read out anything else on our credit. */
export type SpeechPurpose = 'question' | 'guide';

export function sign(text: string, language: string, purpose: SpeechPurpose = 'question') {
  return createHmac('sha256', `nudge-speak:${process.env.SARVAM_API_KEY}`)
    // Preserve existing question signatures; bind automatic speech to its own allowance.
    .update(`${purpose === 'guide' ? 'guide\n' : ''}${language}\n${text}`)
    .digest('base64url');
}

export function isSigned(text: string, language: string, signature: string) {
  return signedPurpose(text, language, signature) !== null;
}

export function signedPurpose(text: string, language: string, signature: string): SpeechPurpose | null {
  const given = Buffer.from(signature);
  for (const purpose of ['question', 'guide'] as const) {
    const expected = Buffer.from(sign(text, language, purpose));
    if (expected.length === given.length && timingSafeEqual(expected, given)) return purpose;
  }
  return null;
}

const windows = {
  question: [{ ms: 60_000, most: 24 }, { ms: 3_600_000, most: 360 }],
  guide: [{ ms: 60_000, most: 12 }, { ms: 3_600_000, most: 120 }],
};
const visits = { question: new Map<string, number[]>(), guide: new Map<string, number[]>() };

/**
 * True when one address asks too often. Server copies do not share this memory,
 * so the prepaid Sarvam balance is the real limit.
 */
export function isTooOften(request: Request, now = Date.now(), purpose: SpeechPurpose = 'question') {
  const address = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  const limits = windows[purpose];
  const bucket = visits[purpose];
  const longest = Math.max(...limits.map(({ ms }) => ms));
  if (bucket.size > 5_000) bucket.clear();
  const recent = (bucket.get(address) ?? []).filter((time) => now - time < longest);
  const tooOften = limits.some(({ ms, most }) => recent.filter((time) => now - time < ms).length >= most);
  if (!tooOften) recent.push(now);
  bucket.set(address, recent);
  return tooOften;
}
