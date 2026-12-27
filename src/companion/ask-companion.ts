import { keepAnswer, readRecording } from '@/audio/sound-file';
import type { DeliveryNote } from '@/companion/delivery-note';
import type { StreamVoice } from '@/audio/source';
import type { AskContext, AskResult } from '@/companion/ask';

/** A bounded wait; recover to listening instead of keeping the microphone closed indefinitely. */
const patience = 12_000;
type AnswerResult = AskResult & { speechUrl?: string };

export async function post(path: string, body: FormData | string, signal: AbortSignal, timeout = patience) {
  const request = new AbortController();
  const stop = () => request.abort();
  const timer = setTimeout(stop, timeout);
  signal.addEventListener('abort', stop);
  if (signal.aborted) stop();
  try {
    const response = await fetch(path, {
      method: 'POST',
      body,
      signal: request.signal,
      ...(typeof body === 'string' && { headers: { 'Content-Type': 'application/json' } }),
    });
    if (!response.ok) throw new Error(`${path} returned ${response.status}`);
    // Read here, so that the time limit covers the whole reply.
    return { body: await response.arrayBuffer(), url: response.url };
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', stop);
  }
}

export async function fetchGuidance(context: AskContext, clip: string, signal: AbortSignal) {
  const { body, url } = await post('/api/guide', JSON.stringify({ context, clip }), signal, 900);
  if (!body.byteLength) return null;
  const result = JSON.parse(new TextDecoder().decode(body));
  return { ...result, kind: 'answer' as const, heard: '', speechUrl: url ? new URL('/api/speak', url).href : undefined };
}

export async function sendDeliveryNote(recording: string, context: AskContext, signal: AbortSignal): Promise<DeliveryNote | null> {
  const form = new FormData();
  form.append('purpose', 'delivery-note');
  form.append('audio', await readRecording(recording), 'note');
  form.append('context', JSON.stringify(context));
  const { body } = await post('/api/ask', form, signal);
  const { note } = JSON.parse(new TextDecoder().decode(body));
  return note === 'door' || note === 'bell' ? note : null;
}

export async function sendQuestion(recording: string | { live: string }, context: AskContext, signal: AbortSignal): Promise<AnswerResult> {
  const form = new FormData();
  if (typeof recording === 'string') form.append('audio', await readRecording(recording), 'question');
  else form.append('live', recording.live);
  form.append('context', JSON.stringify(context));
  const { body, url } = await post('/api/ask', form, signal);
  const result: AnswerResult = JSON.parse(new TextDecoder().decode(body));
  // Follow the actual API origin (Metro in development, the preview/host in production).
  if (result.kind === 'answer' && result.stream && url) result.speechUrl = new URL('/api/speak', url).href;
  return result;
}

/** Turns an answer into sound, and returns where to play it from. */
export async function fetchAnswerVoice(
  { text, signature, stream, speechUrl }: Extract<AnswerResult, { kind: 'answer' }>,
  language: string,
  signal: AbortSignal,
): Promise<string | StreamVoice> {
  signal.throwIfAborted();
  if (stream && speechUrl) {
    return { uri: speechUrl, headers: { 'x-nudge-speech': encodeURIComponent(JSON.stringify({ text, language, signature })) } };
  }
  // An older deployment still answers the existing POST contract.
  return keepAnswer((await post('/api/speak', JSON.stringify({ text, language, signature }), signal)).body);
}
