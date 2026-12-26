import { cubicBezier } from 'react-native-reanimated';

/** Shared timings from docs/DESIGN.md. Keep new movements here so that every practice app agrees. */
export const motion = {
  easeOut: cubicBezier(0.23, 1, 0.32, 1),
  choice: 160,
  strip: 180,
  bar: 240,
  sheet: 260,
  ring: 450,
  skeleton: 900,
  soundBar: 320,
  voiceLevel: 100,
  thinkingDelay: 400,
} as const;

/** Waits that a real app would have. Nothing is really being fetched. */
export const actedWait = { list: 650, payment: 1300 } as const;

/** How long the companion lets the learner notice a wrong choice. */
export const noticeDelay = 1000;
