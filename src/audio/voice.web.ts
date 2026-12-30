import { Asset } from 'expo-asset';

import { setSpeaking } from '@/audio/speaking';
import { streamStartLimit, type StreamVoice, type VoiceSource } from '@/audio/source';

// Two samples of silence.
const SILENCE = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQQAAAAAAAAA';

/**
 * One element for every recording. An iPhone lets an element speak later only
 * if a tap has already started it once, and expo-audio makes a new one each time.
 */
let audio: HTMLAudioElement | undefined;
const fetched = new Set<string>();
let transfer: AbortController | undefined;
let startup: ReturnType<typeof setTimeout> | undefined;
let rate = 1;
let streamUrl: string | undefined;
let cached: { source: StreamVoice; url: string } | undefined;

function getAudio() {
  if (audio) return audio;
  audio = new Audio();
  const update = () => setSpeaking(!audio!.paused && !audio!.ended && audio!.src !== SILENCE);
  audio.onplaying = () => {
    if (audio?.src !== SILENCE) clearTimeout(startup);
    update();
  };
  audio.onpause = update;
  audio.onended = () => {
    update();
    if (audio?.ended) {
      complete(true);
    }
  };
  audio.onerror = () => {
    setSpeaking(false);
    complete(false);
  };
  return audio;
}

function complete(played: boolean) {
  clearTimeout(startup);
  transfer?.abort();
  transfer = undefined;
  const callback = finished;
  finished = undefined;
  callback?.(played);
}

function play(source: string) {
  const voice = getAudio();
  voice.defaultPlaybackRate = source === SILENCE ? 1 : rate;
  voice.src = source;
  voice.preservesPitch = true;
  voice.playbackRate = voice.defaultPlaybackRate;
  // Blocked, offline, or replaced by the next line. The caption is still there.
  const callback = finished;
  voice.play().catch(() => {
    if (finished === callback && !pausedOwner) complete(false);
  });
}

export function speak(clip: VoiceSource, onEnd?: (played: boolean) => void, playbackRate = 1) {
  stopSpeaking();
  rate = playbackRate;
  finished = onEnd;
  if (typeof clip === 'object') {
    if (cached?.source === clip) play(cached.url);
    else void playStream(clip);
  } else play(typeof clip === 'string' ? clip : Asset.fromModule(clip).uri);
}

async function playStream(source: StreamVoice) {
  const controller = new AbortController();
  transfer = controller;
  startup = setTimeout(() => {
    if (transfer !== controller) return;
    const callback = finished;
    stopSpeaking();
    callback?.(false);
  }, streamStartLimit);
  const { signal } = controller;
  const timeout = setTimeout(() => controller.abort(), 20_000);
  try {
    const response = await fetch(source.uri, { headers: source.headers, signal });
    if (!response.ok) throw new Error('Speech unavailable');
    const progressive = typeof MediaSource !== 'undefined' && MediaSource.isTypeSupported('audio/mpeg');
    // Safari versions without MP3 MediaSource support retain complete-file playback.
    if (!progressive || !response.body) {
      const blob = await response.blob();
      if (signal.aborted) return;
      remember(source, blob);
      play(cached!.url);
      return;
    }
    const media = new MediaSource();
    streamUrl = URL.createObjectURL(media);
    const opened = new Promise<void>((resolve, reject) => {
      media.addEventListener('sourceopen', () => resolve(), { once: true });
      signal.addEventListener('abort', () => reject(new Error('Cancelled')), { once: true });
    });
    play(streamUrl);
    await opened;
    signal.throwIfAborted();
    const buffer = media.addSourceBuffer('audio/mpeg');
    const reader = response.body.getReader();
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    try {
      while (true) {
        const { done, value } = await reader.read();
        signal.throwIfAborted();
        if (done) break;
        const bytes = new Uint8Array(value);
        chunks.push(bytes);
        await appendAudio(buffer, bytes, signal);
      }
      if (media.readyState === 'open') media.endOfStream();
      remember(source, new Blob(chunks, { type: 'audio/mpeg' }));
    } finally {
      await reader.cancel().catch(() => {});
      reader.releaseLock();
    }
  } catch {
    if (transfer === controller) {
      audio?.pause();
      setSpeaking(false);
      complete(false);
    }
  } finally {
    clearTimeout(timeout);
  }
}

function remember(source: StreamVoice, blob: Blob) {
  if (cached) URL.revokeObjectURL(cached.url);
  cached = { source, url: URL.createObjectURL(blob) };
}

function appendAudio(buffer: SourceBuffer, bytes: Uint8Array<ArrayBuffer>, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const clean = () => {
      buffer.removeEventListener('updateend', done);
      buffer.removeEventListener('error', failed);
      signal.removeEventListener('abort', failed);
    };
    const done = () => { clean(); resolve(); };
    const failed = () => { clean(); reject(new Error('Speech interrupted')); };
    buffer.addEventListener('updateend', done, { once: true });
    buffer.addEventListener('error', failed, { once: true });
    signal.addEventListener('abort', failed, { once: true });
    try {
      signal.throwIfAborted();
      buffer.appendBuffer(bytes);
    } catch {
      failed();
    }
  });
}

let finished: ((played: boolean) => void) | undefined;

let pausedOwner: typeof finished;

/** Keep the unlocked element and playhead for an explicit resume. */
export function pauseRecording(owner: (played: boolean) => void, pause: boolean) {
  if (!audio || finished !== owner || transfer || streamUrl) return;
  pausedOwner = pause ? owner : undefined;
  if (pause) audio.pause();
  else audio.play().catch(() => {
    if (finished === owner && !pausedOwner) complete(false);
  });
}

export function stopSpeaking() {
  pausedOwner = undefined;
  clearTimeout(startup);
  finished = undefined;
  transfer?.abort();
  transfer = undefined;
  if (audio && audio.src !== SILENCE) audio.pause();
  if (streamUrl) {
    if (audio?.src === streamUrl) {
      audio.removeAttribute('src');
      audio.load();
    }
    URL.revokeObjectURL(streamUrl);
    streamUrl = undefined;
  }
  setSpeaking(false);
}

/** Fetches the recordings early, and lets the learner's next tap unlock the sound. */
export function prepareVoice(clips: (number | string)[]) {
  for (const clip of clips) {
    if (typeof clip === 'string') continue;
    const { uri } = Asset.fromModule(clip);
    if (fetched.has(uri)) continue;
    fetched.add(uri);
    fetch(uri).catch(() => fetched.delete(uri));
  }
  if (!audio) document.addEventListener('click', () => audio ?? play(SILENCE), { once: true, capture: true });
}
