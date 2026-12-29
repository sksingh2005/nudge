import { File, Paths } from 'expo-file-system';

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
