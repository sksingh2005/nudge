import { keepQuestion } from '@/audio/sound-file';

export const relay = process.env.EXPO_PUBLIC_VOICE_RELAY ||
  (process.env.EXPO_OS === 'web' && typeof location !== 'undefined' &&
    ['localhost', '127.0.0.1'].includes(location.hostname) && location.port === '8081'
    ? 'ws://127.0.0.1:8787' : '');

/** Mono, 16 kHz signed little-endian PCM for the existing short-clip route. */
export function wav(chunks: Uint8Array[]) {
  const size = chunks.reduce((n, part) => n + part.length, 0);
  const out = new Uint8Array(size + 44);
  const view = new DataView(out.buffer);
  const label = (index: number, word: string) => {
    for (let i = 0; i < word.length; i++) out[index + i] = word.charCodeAt(i);
  };
  label(0, 'RIFF');
  view.setUint32(4, size + 36, true);
  label(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, 16000, true);
  view.setUint32(28, 32000, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  label(36, 'data');
  view.setUint32(40, size, true);
  let at = 44;
  for (const chunk of chunks) { out.set(chunk, at); at += chunk.length; }
  return out;
}

/** Keep a short local lead-in. Nothing leaves the device until speech or Done. */
export class LiveTurn {
  private chunks: Uint8Array[] = [];
  private bytes = 0;
  private socket?: WebSocket;
  private sent = 0;
  private ready = false;
  private ending = false;
  private failed = false;
  private peak: number | undefined;
  private resolve?: (value: string | null) => void;
  private timer?: ReturnType<typeof setTimeout>;

  constructor(private language: string, private partial: (text: string) => void) {}

  push = (data: Uint8Array) => {
    if (this.ending || !data.length || data.length % 2) return;
    const pcm = new Int16Array(data.buffer, data.byteOffset, data.length / 2);
    let sum = 0;
    for (const value of pcm) sum += value * value;
    this.peak = Math.max(this.peak ?? -80, 10 * Math.log10(sum / pcm.length / 32768 ** 2));
    if (this.bytes + data.length > 928000) return;
    this.chunks.push(data);
    this.bytes += data.length;
    while (!this.socket && !this.failed && this.bytes > 32000 && this.chunks.length > 1)
      this.bytes -= this.chunks.shift()!.length;
    this.flush();
  };

  level() {
    const db = this.peak;
    // A timer can fire between Android's 100 ms buffers. Missing audio is not a quiet room.
    this.peak = undefined;
    return db;
  }

  start() {
    if (this.socket || this.failed) return;
    if (!/^wss:\/\//.test(relay) && !/^ws:\/\/(localhost|127\.0\.0\.1):\d+$/.test(relay)) return this.cancel();
    try {
      const socket = this.socket = new WebSocket(relay + '/' + this.language);
      socket.onerror = socket.onclose = () => this.cancel();
      socket.onmessage = event => {
        if (this.failed) return;
        try {
          const msg = JSON.parse(event.data);
          if (msg.ready) {
            this.ready = true;
            this.flush();
          } else if (typeof msg.partial === 'string' && !this.ending) this.partial(msg.partial.slice(0,500));
          else if (this.ending && typeof msg.signature === 'string') {
            this.resolve?.(event.data);
            this.cancel();
          }
        } catch { this.cancel(); }
      };
    } catch { this.cancel(); }
  }

  private flush() {
    if (!this.ready || !this.socket || this.failed) return;
    try {
      while (this.sent < this.chunks.length) this.socket.send(this.chunks[this.sent++]);
      if (this.ending) this.socket.send('end');
    } catch { this.cancel(); }
  }

  cancel() {
    if (this.failed) return;
    this.failed = true;
    clearTimeout(this.timer);
    this.socket?.close();
    this.resolve?.(null);
  }

  async finish(signal: AbortSignal) {
    if (!this.bytes || signal.aborted) { this.cancel(); return null; }
    this.start();
    this.ending = true;
    const abort = () => this.cancel();
    signal.addEventListener('abort', abort);
    const live = this.failed ? null : await new Promise<string | null>(resolve => {
      this.resolve = resolve;
      this.timer = setTimeout(abort, 2200);
      this.flush();
    });
    signal.removeEventListener('abort', abort);
    if (signal.aborted) return null;
    return live ? { live } : keepQuestion(wav(this.chunks));
  }
}
