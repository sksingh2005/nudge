import { voices } from '@/audio/spoken';
import type { SpokenLanguage } from '@/recipe/types';
import { isSigned, isTooOften } from '@/server/guard';
import { say } from '@/server/sarvam';

/** Reads out an answer that /api/ask has just given. */
export async function POST(request: Request) {
  const { text, language, signature } = (await request.json().catch(() => null)) ?? {};
  if (
    typeof text !== 'string' ||
    typeof language !== 'string' ||
    typeof signature !== 'string' ||
    !Object.hasOwn(voices, language) ||
    !isSigned(text, language, signature)
  ) {
    return new Response(null, { status: 400 });
  }
  if (isTooOften(request)) return new Response(null, { status: 429 });
  try {
    const audio = await say(text, language as SpokenLanguage);
    return new Response(new Uint8Array(audio), {
      headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.warn('speak:', error instanceof Error ? error.message : 'failed');
    return new Response(null, { status: 502 });
  }
}
