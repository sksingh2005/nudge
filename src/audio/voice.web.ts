import { Asset } from 'expo-asset';

import { setSpeaking } from '@/audio/speaking';

// Two samples of silence.
const SILENCE = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQQAAAAAAAAA';

/**
 * One element for every recording. An iPhone lets an element speak later only
 * if a tap has already started it once, and expo-audio makes a new one each time.
 */
let audio: HTMLAudioElement | undefined;
const fetched = new Set<string>();

function getAudio() {
  if (audio) return audio;
  audio = new Audio();
  const update = () => setSpeaking(!audio!.paused && !audio!.ended && audio!.src !== SILENCE);
  audio.onplaying = update;
  audio.onpause = update;
  audio.onended = () => {
    update();
    if (audio?.ended) {
      complete();
    }
  };
  audio.onerror = () => {
    setSpeaking(false);
    complete();
  };
  return audio;
}

function complete() {
  const callback = finished;
  finished = undefined;
  callback?.();
}

function play(source: string) {
  const voice = getAudio();
  voice.src = source;
  // Blocked, offline, or replaced by the next line. The caption is still there.
  const callback = finished;
  voice.play().catch(() => {
    if (finished === callback) complete();
  });
}

export function speak(clip: number | string, onEnd?: () => void) {
  finished = onEnd;
  play(typeof clip === 'string' ? clip : Asset.fromModule(clip).uri);
}

let finished: (() => void) | undefined;

export function stopSpeaking() {
  finished = undefined;
  if (audio && audio.src !== SILENCE) audio.pause();
  setSpeaking(false);
}

/** Fetches the recordings early, and lets the learner's next tap unlock the sound. */
export function prepareVoice(clips: number[]) {
  for (const clip of clips) {
    const { uri } = Asset.fromModule(clip);
    if (fetched.has(uri)) continue;
    fetched.add(uri);
    fetch(uri).catch(() => fetched.delete(uri));
  }
  if (!audio) document.addEventListener('click', () => audio ?? play(SILENCE), { once: true, capture: true });
}
