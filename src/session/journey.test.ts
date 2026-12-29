import { recipes } from '@/recipe';
import { milestone, paths, suggestion } from './journey';
import type { Memory, Visit } from './memory';

function memory(last: string, changes: Partial<Visit> = {}): Memory {
  const visit = { variationId: 'plain', independent: false, completed: true, mistakeIds: [], ...changes };
  return { last, progress: { [last]: { level: 1, recent: [visit] } } };
}

it('keeps every recipe in exactly one open path', () => {
  expect(Object.values(paths).flat().sort()).toEqual(Object.keys(recipes).sort());
});

it('makes a first suggestion and follows the activity the learner actually picked', () => {
  expect(suggestion({ progress: {} })).toBe('bus');
  expect(suggestion(memory('bus'))).toBe('train');
  expect(suggestion(memory('upi-balance'))).toBe('upi-mobile');
  expect(suggestion(memory('food'))).toBe('shopping');
});

it('suggests another try after a correction or an unfinished attempt', () => {
  expect(suggestion(memory('bus', { mistakeIds: ['wrong-date'] }))).toBe('bus');
  const unfinished = memory('train', { completed: false });
  expect(suggestion(unfinished)).toBe('train');
  expect(milestone(unfinished, 'train')).toBeUndefined();
});

it('recognises independent work only from an unassisted, completed attempt', () => {
  expect(milestone(memory('bus'), 'bus')).toBe('done');
  expect(milestone(memory('bus', { independent: true }), 'bus')).toBe('alone');
  expect(milestone(memory('bus', { independent: true, mistakeIds: ['wrong-date'] }), 'bus')).toBe('done');
});

it('skips completed lessons and wraps to another path when needed', () => {
  const state = memory('bus');
  for (const id of paths.travel) state.progress[id] = state.progress.bus;
  expect(suggestion(state)).toBe('upi-balance');
});
