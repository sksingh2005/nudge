export function keepQuestion(bytes: Uint8Array<ArrayBuffer>) {
  return URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
}

/** A finished recording, ready to send. */
export const readRecording = async (uri: string): Promise<Blob> => (await fetch(uri)).blob();

export const forgetRecording = (uri: string) => URL.revokeObjectURL(uri);

let lastAnswer: string | undefined;

/** Keeps one spoken answer at a time, and returns where to play it from. */
export function keepAnswer(sound: ArrayBuffer) {
  if (lastAnswer) URL.revokeObjectURL(lastAnswer);
  lastAnswer = URL.createObjectURL(new Blob([sound], { type: 'audio/mpeg' }));
  return lastAnswer;
}
