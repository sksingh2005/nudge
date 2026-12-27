import { requireOptionalNativeModule } from 'expo';
import { relay } from '@/audio/live';

type Microphone = {
  addListener(event: 'samples', receive: (data: { audio: ArrayBuffer }) => void): { remove(): void };
  start(): Promise<void>;
  stop(): Promise<void>;
};
const ios = process.env.EXPO_OS === 'ios' ? requireOptionalNativeModule<Microphone>('NudgeVoice') : null;
export const duplex = Boolean(ios || (relay && process.env.EXPO_OS === 'web' &&
  typeof AudioContext !== 'undefined' && typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia));
let capturing = false;
export const ownsAudioSession = () => capturing;

export async function capture(push: (data: Uint8Array) => void, signal: AbortSignal) {
  signal.throwIfAborted();
  if (ios) {
    capturing = true;
    const listener = ios.addListener('samples', ({ audio }) => push(new Uint8Array(audio)));
    const stop = async () => {
      listener.remove();
      capturing = false;
      await ios.stop();
    };
    try { await ios.start(); return stop; }
    catch (error) { await stop(); throw error; }
  }
  const audio = new AudioContext({ sampleRate: 16000 });
  let mic: MediaStream | undefined;
  const stop = async () => {
    mic?.getTracks().forEach(track => track.stop());
    await audio.close();
  };
  try {
    if (audio.sampleRate !== 16000) throw new Error('Unsupported microphone rate');
    mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
    const input = audio.createMediaStreamSource(mic);
    const node = audio.createScriptProcessor(1024, 1, 1);
    node.onaudioprocess = event => {
      const samples = event.inputBuffer.getChannelData(0);
      const pcm = Int16Array.from(samples, v => Math.round(Math.max(-1, Math.min(1, v)) * 32767));
      push(new Uint8Array(pcm.buffer));
    };
    input.connect(node);
    node.connect(audio.destination);
    if (audio.state !== 'running') throw new Error('Microphone suspended');
    return stop;
  } catch (error) { await stop(); throw error; }
}
