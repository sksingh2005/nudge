export type Direction = 'forward' | 'sheet' | 'back' | 'rewind';

/** Android and iOS move between screens by themselves. slide.web.ts does it for the browser. */
export function slide(_direction: Direction, navigate: () => void) {
  navigate();
}

/** Tells a waiting slide that the next screen is on the page. */
export function slideArrived() {}
