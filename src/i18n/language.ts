import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { isLanguage } from '@/i18n/localize';
import { strings, type Language } from '@/i18n/strings';

const KEY = 'nudge.language';

/** undefined means not read from the device yet. null means the learner has not chosen. */
let current: Language | null | undefined;
const listeners = new Set<() => void>();

function update(language: Language | null) {
  current = language;
  if (process.env.EXPO_OS === 'web') document.documentElement.lang = language ?? 'hi';
  listeners.forEach((listener) => listener());
}

export async function loadLanguage() {
  if (current !== undefined) return;
  // If storage fails, ask again rather than block the app.
  const saved = await AsyncStorage.getItem(KEY).catch(() => null);
  if (current === undefined) update(isLanguage(saved) ? saved : null);
}

export function setLanguage(language: Language) {
  update(language);
  AsyncStorage.setItem(KEY, language).catch(() => {});
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useLanguage() {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => undefined,
  );
}

/** Hindi stands in when a link opens a screen before the learner has chosen. */
export function useStrings() {
  return strings[useLanguage() ?? 'hi'];
}
