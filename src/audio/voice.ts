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
  });
  return player;
}

/** Plays a recording from the start, in place of any other. If it fails, the caption is still there. */
export function speak(clip: number) {
  const voice = getPlayer();
  voice.pause();
  voice.replace(clip);
  voice.play();
}

export function stopSpeaking() {
  player?.pause();
  setSpeaking(false);
}

/** A phone reads recordings from the app itself, so there is nothing to fetch or unlock. */
export function prepareVoice(_clips: number[]) {}
