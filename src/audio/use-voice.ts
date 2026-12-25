import { useEffect } from 'react';

import { clips } from '@/audio/clips';
import { prepareVoice, speak, stopSpeaking } from '@/audio/voice';
import type { Caption } from '@/companion/decide';
import type { Language } from '@/i18n/strings';

/**
 * Speaks each caption as it appears, and stops when it goes. Returns a function
 * that says it again, or undefined when this language has no recording.
 */
export function useVoice(caption: Caption | null, language: Language, recipeId: string) {
  const clip = caption ? clips[`${caption.clip}.${language}`] : undefined;

  useEffect(() => {
    const needed = Object.keys(clips).filter(
      (name) => name.startsWith(`${recipeId}/`) && name.endsWith(`.${language}`),
    );
    prepareVoice(needed.map((name) => clips[name]!));
  }, [recipeId, language]);

  // It depends on the caption too, so that the same line said twice is heard twice.
  useEffect(() => {
    if (clip === undefined) return;
    speak(clip);
    return stopSpeaking;
  }, [caption, clip]);

  return clip === undefined ? undefined : () => speak(clip);
}
