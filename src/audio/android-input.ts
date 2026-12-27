import type { AudioStream, AudioStreamBuffer } from 'expo-audio';

/** The stream belongs to the screen. Only the current turn may receive its audio. */
export function androidInput() {
  let sink: ((buffer: AudioStreamBuffer) => void) | undefined;
  return {
    receive(buffer: AudioStreamBuffer) { sink?.(buffer); },
    bind(stream: Pick<AudioStream, 'start' | 'stop'>) {
      return async (push: (bytes: Uint8Array) => void, signal: AbortSignal) => {
        signal.throwIfAborted();
        let timer: ReturnType<typeof setTimeout> | undefined;
        let ready!: (valid: boolean) => void;
        const first = new Promise<boolean>(resolve => { ready = resolve; });
        const abort = () => ready(false);
        const current = ({ data, channels, sampleRate }: AudioStreamBuffer) => {
          // Android may silently substitute a hardware rate. Never label it as 16 kHz.
          if (channels !== 1 || sampleRate !== 16000) return abort();
          if (!data.byteLength || data.byteLength % 2) return;
          push(new Uint8Array(data));
          ready(true);
        };
        sink = current;
        const stop = async () => {
          if (current !== sink) return;
          sink = undefined;
          stream.stop();
        };
        try {
          await stream.start();
          signal.throwIfAborted();
          signal.addEventListener('abort', abort);
          timer = setTimeout(abort, 1500);
          if (!await first) throw new Error('No usable Android microphone samples');
          return stop;
        } catch (error) {
          await stop();
          throw error;
        } finally {
          clearTimeout(timer);
          signal.removeEventListener('abort', abort);
        }
      };
    },
  };
}
