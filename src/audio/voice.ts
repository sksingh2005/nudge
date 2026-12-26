import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import { setSpeaking } from '@/audio/speaking';
import type { VoiceSource } from '@/audio/source';

let player: AudioPlayer | undefined;
let current: VoiceSource | undefined;
let inFlight = false;
let playbackId = 0;
let timeout: ReturnType<typeof setTimeout> | undefined;
let unsubscribe: (() => void) | undefined;

function releasePlayer() {
  unsubscribe?.();
  unsubscribe = undefined;
  const old = player;
  player = undefined;
  current = undefined;
  old?.pause();
  old?.release();
}

function complete(played: boolean) {
  clearTimeout(timeout);
  inFlight = false;
  if (!played) releasePlayer();
  const callback = finished;
  finished = undefined;
  callback?.(played);
}

function getPlayer(source: VoiceSource) {
  if (player && current === source) return player;
  releasePlayer();
  // The companion is the point of the app, so a phone left on silent still speaks.
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' }).catch(() => {});
  const created = createAudioPlayer(source, { updateInterval: 100, preferredForwardBufferDuration: 0.3 });
  player = created;
  current = source;
  const subscription = created.addListener('playbackStatusUpdate', ({ playing, didJustFinish, error }) => {
    // A queued event from a replaced source cannot finish the next sentence.
    if (player !== created) return;
    if (error && __DEV__) console.warn('The companion could not speak:', error);
    setSpeaking(playing && !didJustFinish);
    if (didJustFinish || error) {
      complete(!error);
    }
  });
  unsubscribe = () => subscription.remove();
  return created;
}

/** Plays a recording, or an answer at a file address, from the start, in place of any other. If it fails, the caption is still there. */
export function speak(clip: VoiceSource, onEnd?: (played: boolean) => void) {
  const id = ++playbackId;
  finished = onEnd;
  clearTimeout(timeout);
  // A broken player must not leave practice permanently unable to listen.
  timeout = setTimeout(() => {
    if (id !== playbackId) return;
    setSpeaking(false);
    complete(false);
  }, 30_000);
  const replay = player && current === clip && !inFlight;
  try {
    const voice = getPlayer(clip);
    inFlight = true;
    if (replay) {
      voice.pause();
      void voice.seekTo(0).then(() => {
        if (id === playbackId && inFlight) voice.play();
      }).catch(() => { if (id === playbackId) complete(false); });
    } else voice.play();
  } catch {
    complete(false);
  }
}

let finished: ((played: boolean) => void) | undefined;

export function stopSpeaking() {
  playbackId++;
  clearTimeout(timeout);
  finished = undefined;
  player?.pause();
  // Release a pending remote stream on interruption; pausing alone keeps downloading.
  if (inFlight) {
    releasePlayer();
    inFlight = false;
  }
  setSpeaking(false);
}

/** A phone reads recordings from the app itself, so there is nothing to fetch or unlock. */
export function prepareVoice(_clips: number[]) {}
