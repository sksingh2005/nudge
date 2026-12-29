import type { AskResult } from '@/companion/ask';
import { brief, travelAnswer, isFalseComfort } from '@/companion/brief';
import { withoutEcho } from '@/companion/echo';
import { asksForHelp, voiceCommand } from '@/companion/voice-command';
import { screenHelp } from '@/companion/screen-help';
import { isTooOften, sign } from '@/server/guard';
import { readContext } from '@/server/read-context';
import { verifiedTranscript } from '@/server/live';
import { answer, dictateNote, hear, understand } from '@/server/sarvam';

const LARGEST = 1_000_000;

/** A spoken question about the screen in, an answer in text out. Nothing is stored or logged. */
export async function POST(request: Request) {
  if (Number(request.headers.get('content-length')) > LARGEST + 22_000) return refuse(413);
  // React Native's own FormData type has no get().
  const form = (await request.formData().catch(() => null)) as { get(name: string): unknown } | null;
  const context = readContext(form?.get('context'));
  if (!context) return refuse(400);
  const file = form?.get('audio');
  if (file != null && (!(file instanceof Blob) || file.size === 0)) return refuse(400);
  if (file instanceof Blob && file.size > LARGEST) return refuse(413);
  const audio = file instanceof Blob ? file : verifiedTranscript(form?.get('live'), context.language);
  if (audio === null) return refuse(400);
  if (isTooOften(request)) return refuse(429);

  if (form?.get('purpose') === 'delivery-note') {
    if (context.attempt.recipe.picture !== 'food' || context.session.screen !== 'delivery' || !(audio instanceof Blob)) return refuse(400);
    const note = await dictateNote(audio, context.language, request.signal).catch(() => null);
    return Response.json({ note }, { headers: { 'Cache-Control': 'no-store' } });
  }

  const result = await reply(audio, context, request.signal).catch(report);
  // The app must know that this is our failure, and not a silent room.
  if (!result) return refuse(502);
  return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
}

async function reply(
  audio: Blob | string,
  { attempt, session, language, history, name, lastSaid, spoken }: NonNullable<ReturnType<typeof readContext>>,
  signal: AbortSignal,
): Promise<AskResult> {
  const heard = withoutEcho(typeof audio === 'string' ? audio : await hear(audio, language, signal), spoken);
  if (!heard) return { kind: 'reply', reply: 'notHeard' };
  // A familiar control should never wait for a generated answer.
  const command = voiceCommand(heard);
  if (command === 'acknowledge') return { kind: command };
  if (command === 'identity' || command === 'thanks') return { kind: 'reply', reply: command, heard };
  if (command === 'slow' || command === 'normal') return { kind: 'pace', pace: command };
  if (command === 'independent') return { kind: command };
  if (command === 'repeat' && lastSaid) return { kind: command, heard };
  if (command === 'stop') return { kind: 'reply', reply: command, heard };

  const direct = travelAnswer(heard, attempt, session, language);
  if (direct) return { kind: 'answer', heard, text: direct, signature: sign(direct, language), stream: true };

  if (asksForHelp(heard) && screenHelp(attempt, session, language).length) return { kind: 'help', heard };

  // Both at once, because most of what learners say is a question.
  const scamLesson = attempt.recipe.steps.some(({ kind }) => kind === 'request' || kind === 'caller');
  const facts = brief(attempt, session, language);
  const [meaning, text] = await Promise.all([
    understand(heard, Boolean(lastSaid || history.length), signal, scamLesson),
    answer(heard, facts, language, history, name, signal, { lastSaid }).catch(report),
  ]);
  if (meaning === 'repeat') return { kind: 'repeat', heard };
  if (meaning !== 'question') return { kind: 'reply', heard, reply: meaning };
  // Code decides what is right, so an answer that disagrees with it is not given.
  if (!text || isFalseComfort(text, facts)) return { kind: 'hint', heard };
  return { kind: 'answer', heard, text, signature: sign(text, language), stream: true };
}

/** Logs what failed, and never what was said. */
function report(error: unknown) {
  console.warn('ask:', error instanceof Error ? error.message : 'failed');
  return null;
}

const refuse = (status: number) => new Response(null, { status });
