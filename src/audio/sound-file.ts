import { Directory, File, Paths } from 'expo-file-system';

export function keepQuestion(bytes: Uint8Array) {
  const file = new File(Paths.cache, `question-${Date.now()}.wav`);
  file.write(bytes);
  return file.uri;
}

/** A finished recording, ready to send. */
export const readRecording = async (uri: string): Promise<Blob> => new File(uri) as unknown as Blob;

export function forgetRecording(uri: string) {
  const file = new File(uri);
  if (file.exists) file.delete();
}

let lastAnswer: File | undefined;

/** Keeps one spoken answer at a time, and returns where to play it from. */
export function keepAnswer(sound: ArrayBuffer) {
  if (lastAnswer?.exists) lastAnswer.delete();
  lastAnswer = new File(Paths.cache, `answer-${Date.now()}.mp3`);
  lastAnswer.write(new Uint8Array(sound));
  return lastAnswer.uri;
}

let lastLesson: File | undefined;
export function keepLesson(sound: ArrayBuffer) {
  if (lastLesson?.exists) lastLesson.delete();
  lastLesson = new File(Paths.cache, `lesson-${Date.now()}.mp3`);
  lastLesson.write(new Uint8Array(sound));
  return lastLesson.uri;
}

const voices = new Directory(Paths.document, 'voices');
const clipFile = (url: string) => new File(voices, url.slice(url.indexOf('/audio/') + 7).replaceAll('/', '-'));
const saving = new Map<string, Promise<string>>();

/** Where a website recording is kept on this phone, once it has been heard or fetched early. */
export function savedClip(url: string) {
  const file = clipFile(url);
  return file.exists ? file.uri : undefined;
}

/** Downloads a website recording once and keeps it, so that it also plays offline. */
export function saveClip(url: string) {
  let task = saving.get(url);
  if (!task) {
    task = fetch(url).then(async response => {
      if (!response.ok) throw new Error('Recording unavailable');
      const bytes = new Uint8Array(await response.arrayBuffer());
      voices.create({ intermediates: true, idempotent: true });
      const file = clipFile(url);
      file.write(bytes);
      return file.uri;
    }).finally(() => saving.delete(url));
    saving.set(url, task);
  }
  return task;
}
