import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { isName, type Name } from '@/companion/address';

const KEY = 'nudge.name';

/** undefined means not read from the device yet. null means that nobody has asked. */
type Saved = Name | 'none' | null | undefined;
let current: Saved;
const listeners = new Set<() => void>();

function update(name: Saved) {
  current = name;
  listeners.forEach((listener) => listener());
}

export async function loadName() {
  if (current !== undefined) return;
  const saved = await AsyncStorage.getItem(KEY).catch(() => null);
  if (current === undefined) update(isName(saved) || saved === 'none' ? saved : null);
}

export function setName(name: Name | 'none') {
  update(name);
  AsyncStorage.setItem(KEY, name).catch(() => {});
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useSavedName = () => useSyncExternalStore(subscribe, () => current, () => undefined);

/** The name to say, or undefined for none. */
export function useName(): Name | undefined {
  const saved = useSavedName();
  return isName(saved) ? saved : undefined;
}
