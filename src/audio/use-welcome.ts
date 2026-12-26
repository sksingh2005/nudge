import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { beatsFor, welcomeClip } from '@/audio/spoken';
import { sourceOf } from '@/audio/use-voice';
import { prepareVoice, speak, stopSpeaking } from '@/audio/voice';
import type { Name } from '@/companion/address';
import { welcomes, type WelcomeId } from '@/companion/welcomes';
import type { Language } from '@/i18n/strings';
import { breath, readingTime, settle } from '@/motion';

const beatsOfWelcome = (id: WelcomeId, language: Language, name?: Name) =>
  beatsFor(welcomeClip(id), welcomes[id], welcomes[id][language], language, { name });

/** Fetches the words early, so that they start as soon as the page opens. */
export function usePrepareWelcome(id: WelcomeId, language: Language, name?: Name) {
  useEffect(() => {
    const sources = beatsOfWelcome(id, language, name).map((beat) => sourceOf(beat, language));
    prepareVoice(sources.filter((source) => typeof source === 'number'));
  }, [id, language, name]);
}

/** Says a welcome when the page comes into view, one beat after another, and stops when it leaves. */
export function useWelcome(id: WelcomeId, language: Language, name?: Name) {
  const [at, setAt] = useState(0);
  const [round, setRound] = useState(0);
  const beats = beatsOfWelcome(id, language, name);

  useFocusEffect(
    useCallback(() => {
      const said = beatsOfWelcome(id, language, name);
      let timer: ReturnType<typeof setTimeout>;
      let over = false;
      function play(index: number) {
        setAt(index);
        const beat = said[index];
        const next = (wait: number) => {
          if (!over && index + 1 < said.length) timer = setTimeout(() => play(index + 1), wait);
        };
        const source = sourceOf(beat, language);
        if (source === undefined) return next(readingTime(beat.text));
        const began = Date.now();
        // A browser may block sound before the first tap. Then leave time to read instead.
        speak(source, (played) => next(!played || Date.now() - began < 300 ? readingTime(beat.text) : breath));
      }
      const stop = () => {
        over = true;
        clearTimeout(timer);
        stopSpeaking();
      };
      timer = setTimeout(() => play(0), settle);
      const background = AppState.addEventListener('change', (state) => state !== 'active' && stop());
      return () => {
        stop();
        background.remove();
        setAt(0);
      };
      // A new round says it again.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, language, name, round]),
  );

  return {
    beat: beats[at] ?? beats[0],
    longest: beats.reduce((most, { text }) => (text.length > most.length ? text : most), ''),
    canHear: beats.some((beat) => sourceOf(beat, language) !== undefined),
    sayAgain: () => setRound((now) => now + 1),
  };
}
