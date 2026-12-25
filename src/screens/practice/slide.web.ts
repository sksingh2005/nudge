import './slide.css';

import type { Direction } from './slide';

let finishWaiting: (() => void) | undefined;

/**
 * The web stack swaps screens at once. This moves the old and the new one
 * together, as a phone does. A browser without view transitions just swaps them.
 */
export function slide(direction: Direction, navigate: () => void) {
  if (!document.startViewTransition) return navigate();
  const root = document.documentElement;
  root.dataset.slide = direction;
  const transition = document.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        finishWaiting = resolve;
        // Never leave the page frozen if the next screen does not report back.
        setTimeout(resolve, 400);
        navigate();
      }),
  );
  // A newer slide cancels this one, which is not an error.
  transition.ready.catch(() => {});
  transition.finished.finally(() => {
    if (root.dataset.slide === direction) delete root.dataset.slide;
  });
}

export function slideArrived() {
  finishWaiting?.();
  finishWaiting = undefined;
}
