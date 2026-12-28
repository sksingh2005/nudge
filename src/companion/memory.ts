import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';
import { recipes } from '@/recipe';
import { readMemory, type Memory, type Progress } from '@/session/memory';

const key = 'nudge.companion.v1';
let memory: Memory | undefined;
let loading: Promise<void> | undefined;
let writes = Promise.resolve();
const listeners = new Set<() => void>();

function publish(next: Memory) {
  memory = next;
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useMemory() {
  useEffect(() => {
    loading ??= AsyncStorage.getItem(key).catch(() => null).then(raw => publish(readMemory(raw, recipes)));
  }, []);
  return useSyncExternalStore(subscribe, () => memory, () => undefined);
}

function save(next: Memory) {
  publish(next);
  writes = writes.then(() => AsyncStorage.setItem(key, JSON.stringify(next))).catch(() => {});
}

export function saveProgress(id: string, progress: Progress) {
  if (memory && Object.hasOwn(recipes, id)) save({ ...memory, last: id, progress: { ...memory.progress, [id]: progress } });
}

export function savePace(slow: boolean) {
  if (memory) save({ ...memory, slow });
}

export async function forgetProgress() {
  const empty = { progress: {} };
  const before = memory;
  publish(empty);
  const deletion = writes.then(() => AsyncStorage.removeItem(key));
  writes = deletion.catch(() => {});
  try {
    await deletion;
    return true;
  } catch {
    if (memory === empty && before) publish(before);
    return false;
  }
}
