import { loadAsync } from 'expo-font';
import { useEffect, useSyncExternalStore } from 'react';

import { AnekBangla_400Regular } from '@expo-google-fonts/anek-bangla/400Regular';
import { AnekBangla_600SemiBold } from '@expo-google-fonts/anek-bangla/600SemiBold';
import { AnekBangla_700Bold } from '@expo-google-fonts/anek-bangla/700Bold';
import { AnekKannada_400Regular } from '@expo-google-fonts/anek-kannada/400Regular';
import { AnekKannada_600SemiBold } from '@expo-google-fonts/anek-kannada/600SemiBold';
import { AnekKannada_700Bold } from '@expo-google-fonts/anek-kannada/700Bold';
import { AnekMalayalam_400Regular } from '@expo-google-fonts/anek-malayalam/400Regular';
import { AnekMalayalam_600SemiBold } from '@expo-google-fonts/anek-malayalam/600SemiBold';
import { AnekMalayalam_700Bold } from '@expo-google-fonts/anek-malayalam/700Bold';
import { AnekOdia_400Regular } from '@expo-google-fonts/anek-odia/400Regular';
import { AnekOdia_600SemiBold } from '@expo-google-fonts/anek-odia/600SemiBold';
import { AnekOdia_700Bold } from '@expo-google-fonts/anek-odia/700Bold';
import { AnekTelugu_400Regular } from '@expo-google-fonts/anek-telugu/400Regular';
import { AnekTelugu_600SemiBold } from '@expo-google-fonts/anek-telugu/600SemiBold';
import { AnekTelugu_700Bold } from '@expo-google-fonts/anek-telugu/700Bold';
import { MuktaMahee_400Regular } from '@expo-google-fonts/mukta-mahee/400Regular';
import { MuktaMahee_600SemiBold } from '@expo-google-fonts/mukta-mahee/600SemiBold';
import { MuktaMahee_700Bold } from '@expo-google-fonts/mukta-mahee/700Bold';
import { MuktaMalar_400Regular } from '@expo-google-fonts/mukta-malar/400Regular';
import { MuktaMalar_600SemiBold } from '@expo-google-fonts/mukta-malar/600SemiBold';
import { MuktaMalar_700Bold } from '@expo-google-fonts/mukta-malar/700Bold';
import { AnekGujarati_400Regular } from '@expo-google-fonts/anek-gujarati/400Regular';
import { AnekGujarati_600SemiBold } from '@expo-google-fonts/anek-gujarati/600SemiBold';
import { AnekGujarati_700Bold } from '@expo-google-fonts/anek-gujarati/700Bold';

import { useLanguage } from '@/i18n/language';
import type { Additional } from '@/i18n/localize';
import type { Language } from '@/i18n/strings';
import { fonts } from '@/theme';

/** Mukta covers Latin and Devanagari only. Every other script brings its own regular, semibold and bold. */
const files: Record<Additional, [regular: number, semiBold: number, bold: number]> = {
  ta: [MuktaMalar_400Regular, MuktaMalar_600SemiBold, MuktaMalar_700Bold],
  te: [AnekTelugu_400Regular, AnekTelugu_600SemiBold, AnekTelugu_700Bold],
  bn: [AnekBangla_400Regular, AnekBangla_600SemiBold, AnekBangla_700Bold],
  kn: [AnekKannada_400Regular, AnekKannada_600SemiBold, AnekKannada_700Bold],
  ml: [AnekMalayalam_400Regular, AnekMalayalam_600SemiBold, AnekMalayalam_700Bold],
  gu: [AnekGujarati_400Regular, AnekGujarati_600SemiBold, AnekGujarati_700Bold],
  pa: [MuktaMahee_400Regular, MuktaMahee_600SemiBold, MuktaMahee_700Bold],
  or: [AnekOdia_400Regular, AnekOdia_600SemiBold, AnekOdia_700Bold],
};

type Weight = keyof typeof fonts;
const familyOf = (language: Additional): Record<string, string> => ({
  [fonts.regular]: `${language}-regular`,
  [fonts.medium]: `${language}-regular`,
  [fonts.semiBold]: `${language}-semiBold`,
  [fonts.bold]: `${language}-bold`,
} satisfies Record<(typeof fonts)[Weight], string>);

const isAdditional = (language?: Language | null): language is Additional => !!language && language in files;

// A failed download counts as settled, so the phone's own font shows instead of nothing.
const settled = new Map<Additional, Record<string, string> | null>();
const started = new Set<Additional>();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

function load(language: Additional) {
  if (started.has(language)) return;
  started.add(language);
  const [regular, semiBold, bold] = files[language];
  loadAsync({ [`${language}-regular`]: regular, [`${language}-semiBold`]: semiBold, [`${language}-bold`]: bold })
    .then(() => settled.set(language, familyOf(language)), () => {
      settled.set(language, null);
      started.delete(language);
    })
    .then(() => listeners.forEach(listener => listener()));
}

/** Loads the font for the chosen language only. True once it is ready, or not needed. */
export function useLoadScriptFont() {
  const language = useLanguage();
  useEffect(() => { if (isAdditional(language)) load(language); }, [language]);
  return useSyncExternalStore(subscribe, () => !isAdditional(language) || settled.has(language), () => true);
}

/** Swaps a Mukta weight for the same weight in the learner's script. */
export function useScriptFont(mukta: string) {
  const language = useLanguage();
  return useSyncExternalStore(subscribe,
    () => (isAdditional(language) && settled.get(language)?.[mukta]) || mukta, () => mukta);
}
