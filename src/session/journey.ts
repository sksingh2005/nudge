import type { Memory } from './memory';

export const paths = {
  travel: ['bus', 'train', 'maps', 'cab'],
  money: ['upi-balance', 'upi-mobile', 'upi', 'upi-address', 'upi-bank', 'recharge', 'electricity'],
  everyday: ['food', 'shopping', 'food-upi', 'doctor', 'gas'],
} as const;

export type Lesson = (typeof paths)[keyof typeof paths][number];

export function milestone(memory: Memory, id: Lesson) {
  const visits = memory.progress[id]?.recent ?? [];
  if (visits.some(v => v.completed && v.independent && !v.mistakeIds.length)) return 'alone';
  if (visits.some(v => v.completed)) return 'done';
}

// A correction is worth revisiting. Otherwise stay on the learner's chosen path.
export function suggestion(memory: Memory): Lesson {
  const groups: readonly (readonly Lesson[])[] = Object.values(paths);
  const path = groups.find(group => group.some(id => id === memory.last));
  const last = path?.find(id => id === memory.last);
  if (!last || !path) return 'bus';
  const visit = memory.progress[last]?.recent.at(-1);
  if (!visit?.completed || visit.mistakeIds.length) return last;
  const start = path.indexOf(last) + 1;
  return [...path.slice(start), ...path.slice(0, start), ...groups.flat()]
    .find(id => !milestone(memory, id)) ?? last;
}
