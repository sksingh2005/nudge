import { keepAnswer, readRecording } from '@/audio/sound-file';
import type { AskContext, AskResult } from '@/companion/ask';

/** Longer than the server's own limits added together. */
const patience = 17_000;

async function post(path: string, body: FormData | string, signal: AbortSignal) {
  const request = new AbortController();
  const stop = () => request.abort();
  const timer = setTimeout(stop, patience);
  signal.addEventListener('abort', stop);
  try {
    const response = await fetch(path, {
      method: 'POST',
      body,
      signal: request.signal,
      ...(typeof body === 'string' && { headers: { 'Content-Type': 'application/json' } }),
    });
    if (!response.ok) throw new Error(`${path} returned ${response.status}`);
    // Read here, so that the time limit covers the whole reply.
    return await response.arrayBuffer();
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', stop);
  }
}

export async function sendQuestion(recording: string, context: AskContext, signal: AbortSignal): Promise<AskResult> {
  const form = new FormData();
  form.append('audio', await readRecording(recording), 'question');
  form.append('context', JSON.stringify(context));
  return JSON.parse(new TextDecoder().decode(await post('/api/ask', form, signal)));
}

/** Turns an answer into sound, and returns where to play it from. */
export async function fetchAnswerVoice(
  { text, signature }: Extract<AskResult, { kind: 'answer' }>,
  language: string,
  signal: AbortSignal,
) {
  return keepAnswer(await post('/api/speak', JSON.stringify({ text, language, signature }), signal));
}
