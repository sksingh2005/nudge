import { keepLesson, saveClip, savedClip } from '@/audio/sound-file';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import { setSpeaking } from '@/audio/speaking';
import { ownsAudioSession } from '@/audio/capture';
import { streamStartLimit, type VoiceSource } from '@/audio/source';

let player: AudioPlayer | undefined;
let current: VoiceSource | undefined;
let inFlight = false;
let paused = false;
let playbackId = 0;
let timeout: ReturnType<typeof setTimeout> | undefined;
let startup: ReturnType<typeof setTimeout> | undefined;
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
  clearTimeout(startup);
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
  if (!ownsAudioSession()) setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' }).catch(() => {});
  const created = createAudioPlayer(source, { updateInterval: 100, preferredForwardBufferDuration: 0.3 });
  player = created;
  current = source;
  const subscription = created.addListener('playbackStatusUpdate', ({ playing, didJustFinish, error }) => {
    // A queued event from a replaced source cannot finish the next sentence.
    if (player !== created) return;
    if (playing) clearTimeout(startup);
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
export function speak(clip: VoiceSource, onEnd?: (played: boolean) => void, rate = 1) {
  const id = ++playbackId;
  paused = false;
  finished = onEnd;
  clearTimeout(timeout);
  // A broken player must not leave practice permanently unable to listen.
  const stalled = () => {
    if (id !== playbackId) return;
    setSpeaking(false);
    complete(false);
  };
  timeout = setTimeout(stalled, 30_000 / rate);
  clearTimeout(startup);
  if (typeof clip === 'object' && !clip.uri.startsWith('/api/clip?')) startup = setTimeout(stalled, streamStartLimit);
  // Expo resolves relative API URLs in fetch. The native media player needs a file URI.
  if (typeof clip === 'object' && clip.uri.startsWith('/api/clip?')) {
    const uri = clip.uri;
    const controller = new AbortController();
    startup = setTimeout(() => { controller.abort(); stalled(); }, streamStartLimit);
    void fetch(uri, { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error('Lesson audio unavailable');
      const bytes = await response.arrayBuffer();
      if (!controller.signal.aborted && id === playbackId) speak(keepLesson(bytes), onEnd, rate);
    }).catch(() => { if (!controller.signal.aborted && id === playbackId) stalled(); });
    return;
  }
  // Android keeps only Hindi in the app. Other recordings are fetched once, then played from the phone.
  if (typeof clip === 'string' && clip.startsWith('https://')) {
    const saved = savedClip(clip);
    if (saved) return speak(saved, onEnd, rate);
    let late = false;
    startup = setTimeout(() => { late = true; stalled(); }, streamStartLimit);
    saveClip(clip).then(uri => { if (!late && id === playbackId) speak(uri, onEnd, rate); })
      .catch(() => { if (!late && id === playbackId) stalled(); });
    return;
  }
  const replay = player && current === clip && !inFlight;
  try {
    const voice = getPlayer(clip);
    voice.shouldCorrectPitch = true;
    voice.setPlaybackRate(rate);
    inFlight = true;
    if (replay) {
      voice.pause();
      void voice.seekTo(0).then(() => {
        if (id === playbackId && inFlight && !paused) voice.play();
      }).catch(() => { if (id === playbackId) complete(false); });
    } else voice.play();
  } catch {
    complete(false);
  }
}

let finished: ((played: boolean) => void) | undefined;

/** Only the owner of the current prepared clip can pause or resume it. */
export function pauseRecording(owner: (played: boolean) => void, pause: boolean) {
  if (!player || !inFlight || typeof current === 'object' || finished !== owner) return;
  paused = pause;
  clearTimeout(timeout);
  try {
    if (pause) {
      player.pause();
      setSpeaking(false);
    } else {
      timeout = setTimeout(() => {
        setSpeaking(false);
        complete(false);
      }, 30_000);
      player.play();
    }
  } catch {
    complete(false);
  }
}

export function stopSpeaking() {
  playbackId++;
  clearTimeout(startup);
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

/** Recordings inside the app are ready. Fetch the others early, so that the first play does not wait. */
export function prepareVoice(clips: (number | string)[]) {
  for (const clip of clips) {
    if (typeof clip === 'string' && clip.startsWith('https://') && !savedClip(clip)) saveClip(clip).catch(() => {});
  }
}
