import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

const key = 'nudge.largeText';
let large = false;
let chosen = false;
const listeners = new Set<() => void>();

function publish(value: boolean) {
  large = value;
  listeners.forEach(listener => listener());
}

export async function loadTextSize() {
  const value = await AsyncStorage.getItem(key).catch(() => null);
  if (!chosen) publish(value === 'large');
}

export function setLarge(value: boolean) {
  chosen = true;
  publish(value);
  AsyncStorage.setItem(key, value ? 'large' : 'standard').catch(() => {});
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useLargeText() {
  return useSyncExternalStore(subscribe, () => large, () => false);
}
