import { useSyncExternalStore } from 'react';

let speaking = false;
const listeners = new Set<() => void>();

/** Only the players in voice.ts and voice.web.ts call this. */
export function setSpeaking(next: boolean) {
  if (next === speaking) return;
  speaking = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSpeaking() {
  return useSyncExternalStore(
    subscribe,
    () => speaking,
    () => false,
  );
}
