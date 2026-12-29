import { added } from '@/i18n/localize';
import { useEffect } from 'react';

import { voiceOwner } from '@/audio/spoken';
import { clips } from '@/audio/clips';
import { prepareVoice } from '@/audio/voice';
import type { StreamVoice } from '@/audio/source';
import { names } from '@/companion/address';
import type { Language } from '@/i18n/strings';

/** Something the companion says: a recording in the app, or a live answer. */
export type Said = { clip?: string; sound?: string | StreamVoice };

export function sourceOf(said: Said | null, language: Language) {
  if (said?.sound || !said?.clip) return said?.sound;
  const bundled = clips[said.clip + '.' + language];
  if (bundled || !added.some(l => l === language)) return bundled;
  return { uri: '/api/clip?language=' + language + '&clip=' + encodeURIComponent(said.clip), headers: {} };
}

/** Fetches what the companion is likely to say on these screens. The rest loads when it is needed. */
export function useVoice(language: Language, recipeId: string, screens: string[], name?: string) {
  const wanted = screens.join();
  useEffect(() => {
    const folders = wanted.split(',').map((screen) => `${voiceOwner(recipeId, screen)}/${screen}/`);
    const needed = Object.keys(clips).filter((clip) => {
      // Hints and repeated mistakes are rare, so they are not worth the learner's data yet.
      if (!clip.endsWith(`.${language}`) || /\/(stuck|show|again|later|hint)\b/.test(clip)) return false;
      const other = Object.keys(names).some((each) => each !== name && clip.includes(`.${each}.`));
      return !other && folders.some((folder) => clip.startsWith(folder));
    });
    prepareVoice(needed.map((clip) => clips[clip]!));
  }, [recipeId, language, wanted, name]);
}
