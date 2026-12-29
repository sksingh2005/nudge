import { allRecordings } from '@/audio/spoken';
import { brief, isFalseComfort } from '@/companion/brief';
import { readContext } from '@/server/read-context';
import { answer } from '@/server/sarvam';
import { isTooOften, sign } from '@/server/guard';
import { visibleMistakes } from '@/session/session';

/** Optional short reactions to code-selected guidance. Offline recordings remain the fallback. */
export async function POST(request: Request) {
  if (Number(request.headers.get('content-length')) > 10_000) return new Response(null, { status: 413 });
  const raw = await request.text();
  if (raw.length > 8_000) return new Response(null, { status: 413 });
  const input = (() => { try { return JSON.parse(raw); } catch { return null; } })();
  const context = readContext(typeof input?.context === 'object' ? JSON.stringify(input.context) : null);
  if (!context || typeof input?.clip !== 'string' || input.clip.length > 180) return new Response(null, { status: 400 });
  const { attempt, session, language, history, name, lastSaid } = context;
  // Restrict live narration to this screen's guidance. Corrections stay deterministic/prepared.
  if (!input.clip.startsWith(`${attempt.recipe.id}/${session.screen}/`) || visibleMistakes(session, attempt).length) return new Response(null, { status: 204 });
  const prepared = allRecordings([attempt.recipe], [language]).find(line => line.clip === input.clip && line.language === language);
  if (!prepared) return new Response(null, { status: 400 });
  if (isTooOften(request, Date.now(), 'guide')) return new Response(null, { status: 429 });
  try {
    const facts = brief(attempt, session, language);
    const action = input.clip.includes('/says/') ? 'The learner JUST SELECTED the option marked Chosen in the facts. The selection is complete; do not describe it conditionally.' :
      input.clip.includes('/right/') ? 'The required choice is already selected. Acknowledge its current state without asking them to select it again.' :
      'The learner is viewing the current screen. Offer one relevant next action, without restarting a lesson.';
    const text = await answer('Respond to the current app action, using only the screen facts.', facts, language, history, name, request.signal, { lastSaid, guidance: action });
    if (isFalseComfort(text, facts)) return new Response(null, { status: 204 });
    return Response.json({ text, signature: sign(text, language, 'guide'), stream: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return new Response(null, { status: 204 });
  }
}
