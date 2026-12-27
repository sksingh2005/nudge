import { useAudioStream } from 'expo-audio';
import { useMemo } from 'react';

import { androidInput } from '@/audio/android-input';
import { relay } from '@/audio/live';

export function useCapture() {
  const input = useMemo(androidInput, []);
  const { stream } = useAudioStream({
    sampleRate: 16000, channels: 1, encoding: 'int16', onBuffer: input.receive,
  });
  return useMemo(() => relay ? input.bind(stream) : undefined, [input, stream]);
}
