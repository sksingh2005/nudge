import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { sourceOf } from '@/audio/use-voice';
import { pauseRecording, speak, stopSpeaking } from '@/audio/voice';
import type { Language } from '@/i18n/strings';
import { narration, type Journey } from './journey';

type Status = 'idle' | 'playing' | 'paused' | 'unavailable';

export function useNarration({ page, silent }: Journey, language: Language | undefined) {
  const clips = narration(page);
  const [status, setStatus] = useState<Status>('idle');
  const [quiet, setQuiet] = useState(false);
  const owner = useRef<((played: boolean) => void) | null>(null);

  const stop = useCallback(() => {
    if (owner.current) stopSpeaking();
    owner.current = null;
    setStatus('idle');
  }, []);

  const replay = useCallback(() => {
    stop();
    if (!language) return;
    const queue = clips.split(',');
    function read() {
      const clip = queue.shift();
      const source = clip && language && sourceOf({ clip }, language);
      if (!source) return setStatus('unavailable');
      const done = (played: boolean) => {
        if (owner.current !== done) return;
        owner.current = null;
        if (!played) setStatus('unavailable');
        else if (queue.length) read();
        else setStatus('idle');
      };
      owner.current = done;
      setStatus('playing');
      speak(source, done);
    }
    read();
  }, [clips, language, stop]);

  useFocusEffect(useCallback(() => {
    if (!quiet && !silent && clips && AppState.currentState !== 'background') replay();
    const sub = AppState.addEventListener('change', state => { if (state !== 'active') stop(); });
    return () => { sub.remove(); stop(); };
  }, [clips, quiet, silent, replay, stop]));

  function toggle() {
    if (!owner.current) return replay();
    const pause = status === 'playing';
    setStatus(pause ? 'paused' : 'playing');
    pauseRecording(owner.current, pause);
  }

  return { status, quiet, toggle, replay, toggleQuiet: () => setQuiet(!quiet) };
}
