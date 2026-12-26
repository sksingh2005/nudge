import { voices } from '@/audio/spoken';
import type { SpokenLanguage } from '@/recipe/types';
import { signedPurpose, isTooOften } from '@/server/guard';
import { say, streamSpeech } from '@/server/sarvam';

/** Native players can start this MP3 before synthesis finishes. No private text in the URL. */
export async function GET(request: Request) {
  const encoded = request.headers.get('x-nudge-speech');
  if (!encoded || encoded.length > 4_000) return new Response(null, { status: 400 });
  let input: unknown;
  try {
    input = JSON.parse(decodeURIComponent(encoded));
  } catch {
    return new Response(null, { status: 400 });
  }
  const speech = readSpeech(input);
  if (!speech) return new Response(null, { status: 400 });
  if (isTooOften(request, Date.now(), speech.purpose)) return new Response(null, { status: 429 });
  try {
    const audio = await streamSpeech(speech.text, speech.language, request.signal);
    return new Response(audio, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'no-store',
        'Accept-Ranges': 'none',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    // Neither text nor provider error bodies belong in logs.
    return new Response(null, { status: 502 });
  }
}

function readSpeech(input: unknown) {
  if (!input || typeof input !== 'object') return null;
  const { text, language, signature } = input as Record<string, unknown>;
  if (typeof text !== 'string' || !text.length || text.length > 300 ||
    typeof language !== 'string' || !Object.hasOwn(voices, language) ||
    typeof signature !== 'string' || signature.length !== 43) return null;
  const purpose = signedPurpose(text, language, signature);
  return purpose ? { text, language: language as SpokenLanguage, purpose } : null;
}

/** Reads out an answer that /api/ask has just given. */
export async function POST(request: Request) {
  const input: unknown = await request.json().catch(() => null);
  const speech = readSpeech(input);
  if (!speech) {
    return new Response(null, { status: 400 });
  }
  if (isTooOften(request, Date.now(), speech.purpose)) return new Response(null, { status: 429 });
  try {
    const audio = await say(speech.text, speech.language);
    return new Response(new Uint8Array(audio), {
      headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.warn('speak:', error instanceof Error ? error.message : 'failed');
    return new Response(null, { status: 502 });
  }
}
