import { allRecordings } from '@/audio/spoken';
import { added, type Additional } from '@/i18n/localize';
import { recipes } from '@/recipe';
import { isTooOften } from '@/server/guard';
import { say } from '@/server/sarvam';

// Only prewritten public lesson lines are eligible. Never synthesize client text.
const lines = new Map<Additional, Map<string, string>>();
const audio = new Map<string, Promise<Uint8Array<ArrayBuffer>>>();

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const language = added.find(l => l === query.get('language'));
  const clip = query.get('clip');
  if (!language || !clip || clip.length > 180) return new Response(null, { status: 400 });
  if (!lines.has(language)) {
    const entries = allRecordings(Object.values(recipes), [language]);
    lines.set(language, new Map(entries.map(entry => [entry.clip, entry.text])));
  }
  const text = lines.get(language)?.get(clip);
  if (!text) return new Response(null, { status: 404 });

  const key = language + '/' + text;
  let pending = audio.get(key);
  if (!pending) {
    if (isTooOften(request)) return new Response(null, { status: 429 });
    pending = say(text, language).then(bytes => new Uint8Array(bytes));
    if (audio.size >= 128) audio.delete(audio.keys().next().value!);
    audio.set(key, pending);
  }
  try {
    return new Response(await pending, { headers: {
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
    } });
  } catch {
    audio.delete(key);
    return new Response(null, { status: 502 });
  }
}
