import { capture, duplex } from '@/audio/capture';

export function useCapture() {
  return duplex ? capture : undefined;
}
