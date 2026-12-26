import { useEffect } from 'react';

import { clips } from '@/audio/clips';
import { prepareVoice } from '@/audio/voice';
import type { Language } from '@/i18n/strings';

/** Something the companion says: a recording in the app, or a live answer. */
export type Said = { clip?: string; sound?: string };

export function sourceOf(said: Said | null, language: Language) {
  return said?.sound ?? (said?.clip ? clips[`${said.clip}.${language}`] : undefined);
}

export function useVoice(language: Language, recipeId: string) {
  useEffect(() => {
    // Hints are rare, so they are not worth the learner's data until one is needed.
    const needed = Object.keys(clips).filter(
      (name) =>
        name.startsWith(`${recipeId}/`) && !name.startsWith(`${recipeId}/hint/`) && name.endsWith(`.${language}`),
    );
    prepareVoice(needed.map((name) => clips[name]!));
  }, [recipeId, language]);
}
