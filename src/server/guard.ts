import { createHmac, timingSafeEqual } from 'node:crypto';

/** Signs an answer, so that /api/speak cannot be used to read out anything else on our credit. */
export function sign(text: string, language: string) {
  return createHmac('sha256', `nudge-speak:${process.env.SARVAM_API_KEY}`)
    .update(`${language}\n${text}`)
    .digest('base64url');
}

export function isSigned(text: string, language: string, signature: string) {
  const expected = Buffer.from(sign(text, language));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

const windows = [
  { ms: 60_000, most: 24 },
  { ms: 3_600_000, most: 360 },
];
const visits = new Map<string, number[]>();

/**
 * True when one address asks too often. Server copies do not share this memory,
 * so the prepaid Sarvam balance is the real limit.
 */
export function isTooOften(request: Request, now = Date.now()) {
  const address = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  const longest = Math.max(...windows.map(({ ms }) => ms));
  if (visits.size > 5_000) visits.clear();
  const recent = (visits.get(address) ?? []).filter((time) => now - time < longest);
  const tooOften = windows.some(({ ms, most }) => recent.filter((time) => now - time < ms).length >= most);
  if (!tooOften) recent.push(now);
  visits.set(address, recent);
  return tooOften;
}
