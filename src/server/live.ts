import { createHmac, timingSafeEqual } from 'node:crypto';

export function verifiedTranscript(value: unknown, language: string, now = Date.now()) {
  if (typeof value !== 'string' || value.length > 4000 || !process.env.SARVAM_API_KEY) return null;
  try {
    const { text, expires, signature } = JSON.parse(value);
    if (typeof text !== 'string' || text.length > 500 || typeof signature !== 'string' ||
        !Number.isSafeInteger(expires) || expires < now || expires > now + 30000) return null;
    const expected = createHmac('sha256', 'nudge-live:' + process.env.SARVAM_API_KEY)
      .update(JSON.stringify([language, expires, text])).digest();
    const actual = Buffer.from(signature, 'base64url');
    return actual.length === expected.length && timingSafeEqual(actual, expected) ? text : null;
  } catch { return null; }
}
