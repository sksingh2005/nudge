import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import { setSpeaking } from '@/audio/speaking';

let player: AudioPlayer | undefined;

function getPlayer() {
  if (player) return player;
  // The companion is the point of the app, so a phone left on silent still speaks.
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' }).catch(() => {});
  player = createAudioPlayer(null);
  player.addListener('playbackStatusUpdate', ({ playing, didJustFinish, error }) => {
    if (error && __DEV__) console.warn('The companion could not speak:', error);
    setSpeaking(playing && !didJustFinish);
    if (didJustFinish || error) {
      const callback = finished;
      finished = undefined;
      callback?.();
    }
  });
  return player;
}

/** Plays a recording, or an answer at a file address, from the start, in place of any other. If it fails, the caption is still there. */
export function speak(clip: number | string, onEnd?: () => void) {
  finished = onEnd;
  const voice = getPlayer();
  voice.pause();
  voice.replace(clip);
  voice.play();
}

let finished: (() => void) | undefined;

export function stopSpeaking() {
  finished = undefined;
  player?.pause();
  setSpeaking(false);
}

/** A phone reads recordings from the app itself, so there is nothing to fetch or unlock. */
export function prepareVoice(_clips: number[]) {}
