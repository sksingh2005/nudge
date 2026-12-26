import {
  AudioQuality,
  IOSOutputFormat,
  getRecordingPermissionsAsync,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  type AudioRecorder,
  type RecordingOptions,
} from 'expo-audio';

import { forgetRecording } from '@/audio/sound-file';

/** Small files with one voice in them, because the learner may be on mobile data. */
export const questionRecording: RecordingOptions = {
  extension: '.m4a',
  sampleRate: 16_000,
  numberOfChannels: 1,
  bitRate: 32_000,
  isMeteringEnabled: true,
  // Made for calls: it removes the phone's own speaker, so that the learner can talk over the companion.
  android: { audioSource: 'voice_communication', outputFormat: 'mpeg4', audioEncoder: 'aac' },
  ios: { outputFormat: IOSOutputFormat.MPEG4AAC, audioQuality: AudioQuality.HIGH },
  web: { mimeType: 'audio/webm', bitsPerSecond: 32_000 },
};

/**
 * Whether the microphone can be open while the companion speaks. On an iPhone
 * that makes the companion quiet, and nothing removes its voice from the recording.
 */
export const canTalkOver = () =>
  process.env.EXPO_OS === 'android' ||
  (process.env.EXPO_OS === 'web' && !/iPhone|iPad/.test(navigator.userAgent) && !(/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));

/** An iPhone plays sound quietly through the earpiece while recording is allowed, so it is on only then. */
const allowRecording = (allowsRecording: boolean) =>
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers', allowsRecording });

/** Web permission must start inside the Start gesture. Expo releases the test stream. */
export async function permission(explicit = false) {
  try {
    const check = process.env.EXPO_OS === 'web' || explicit
      ? requestRecordingPermissionsAsync : getRecordingPermissionsAsync;
    return (await check()).granted;
  } catch {
    return false;
  }
}

/** Gets ready to record. Throws when the learner says no, or when there is no microphone. */
export async function openMicrophone(recorder: AudioRecorder) {
  await allowRecording(true);
  try {
    await recorder.prepareToRecordAsync();
  } catch (error) {
    await allowRecording(false);
    throw error;
  }
}

/** Stops, lets the microphone go, and returns where the recording is. */
export async function closeMicrophone(recorder: AudioRecorder) {
  // A recorder that was opened but never started keeps the microphone until it stops.
  try {
    if (!recorder.isRecording) recorder.record();
    await recorder.stop();
    // Expo Web resolves on dataavailable. Tracks are released by the subsequent
    // MediaRecorder stop event, before another player or recorder may start.
    if (process.env.EXPO_OS === 'web') await new Promise(resolve => setTimeout(resolve, 50));
    return recorder.uri;
  } finally {
    await allowRecording(false);
  }
}

/** Stops and throws the recording away. */
export async function dropRecording(recorder: AudioRecorder) {
  try {
    const uri = await closeMicrophone(recorder);
    if (uri) forgetRecording(uri);
  } catch {
    // The screen has closed, and took the recorder with it.
  }
}
