import { bus } from '@/recipe/bus';
import { train } from '@/recipe/train';
import { upi } from '@/recipe/upi';
import { intervene, nextLesson, readMemory, remember, type Progress, type Support } from './memory';
import { practiceReducer, startPractice, type Practice, type PracticeAction } from './practice';

const run = (state: Practice, ...actions: PracticeAction[]) => actions.reduce(practiceReducer, state);
const arrive = (screen: string): PracticeAction => ({ type: 'arrive', screen });
const date = (value: number): PracticeAction => ({ type: 'choose', field: 'date', value });
const begin = (level: Support = 1, variation = 'plain') =>
  run(startPractice(bus, variation, new Date(2026, 11, 25), level), arrive('date'));
const review = (state: Practice) => run(state, arrive('bus'), { type: 'choose', field: 'bus', value: 'neela' },
  arrive('seat'), { type: 'choose', field: 'seat', value: 4 }, arrive('review'));
const finish = (state: Practice) => run(review(run(state, date(1))), arrive('ticket'));

it.each([1, 2, 3] as const)('keeps the no-window seat guidance at level %i', level => {
  const seats = run(begin(level, 'bus-seat'), date(1), arrive('bus'),
    { type: 'choose', field: 'bus', value: 'neela' }, arrive('seat'));
  expect(seats.caption?.clip).toBe('bus/seat/no-windows/0');
  const chosen = run(seats, { type: 'choose', field: 'seat', value: 3 });
  expect(chosen.caption?.clip).toBe('bus/seat/kept/0');
});

it.each([1, 2] as const)('offers both hints at level %i and highlights only on the second', level => {
  const first = run(begin(level), { type: 'nudge', stage: 1 });
  expect(first.caption?.clip).toBe('bus/date/stuck/0');
  expect(first.caption?.highlight).toBeUndefined();
  const second = run(first, { type: 'nudge', stage: 2 });
  expect(second.caption?.highlight).toEqual({ field: 'date', value: 1 });
});

it('remembers a missed date even after correction and targets it again across launches', () => {
  const state = run(begin(1, 'bus-date'), { type: 'explain' });
  const progress = remember(undefined, finish(state));
  const saved = JSON.stringify({ last: 'bus', progress: { bus: progress }, slow: true });
  const restored = readMemory(saved, { bus, train });
  expect(restored.slow).toBe(true);
  expect(restored.progress.bus.level).toBe(1);
  expect(nextLesson(bus, restored.progress.bus)).toBe('bus-date');
  expect(nextLesson(train, restored.progress.train)).toBe('plain');
  expect(saved).not.toMatch(/choices|neela|events|caption|transcript/);
});

it('steps back after self-correction and two clean attempts, and keeps only five visits', () => {
  let progress = remember(undefined, finish(run(begin(), date(2))));
  expect(progress.level).toBe(2);
  expect(nextLesson(bus, progress)).toBe('bus-date');
  progress = remember(progress, finish(begin(progress.level, 'bus-date')));
  expect(progress.level).toBe(3);
  for (let i = 0; i < 6; i++) progress = remember(progress, finish(begin(progress.level)));
  expect(progress.recent).toHaveLength(5);
  expect(progress.recent[4].independent).toBe(true);
});

it('waits until review, and steps closer after the same mistake twice', () => {
  const first = begin(2);
  expect(intervene(first)).toBe(false);
  const seen = review(first);
  expect(seen.caption?.about?.field).toBe('date');
  const twice = review(run(seen, arrive('date'), date(2)));
  expect(remember(undefined, finish(twice)).level).toBe(1);
});

it('keeps independent review quiet, allows help, and records consequences', () => {
  const alone = begin(3);
  expect(run(alone, { type: 'nudge', stage: 1 })).toBe(alone);
  const seen = review(alone);
  expect(seen.caption).toBeNull();
  const consequence = run(seen, arrive('what-if'));
  expect(consequence.caption?.clip).toBe('bus/wrong-date/consequence');
  expect(remember(undefined, consequence).recent[0]).toMatchObject({ completed: false, mistakeIds: ['wrong-date'] });
  const helped = run(alone, { type: 'support', level: 1 });
  expect(intervene(helped)).toBe(true);
  expect(remember(undefined, finish(helped)).recent[0].independent).toBe(false);
  expect(remember(undefined, finish(run(alone, { type: 'replayHelp' }))).recent[0].independent).toBe(false);
});

it('does not increase independence after the second hint', () => {
  const helped = run(begin(), { type: 'nudge', stage: 1 }, { type: 'nudge', stage: 2 });
  expect(remember(undefined, finish(helped)).level).toBe(1);
});

it('discards corrupt data and selects a matching payment variation', () => {
  expect(readMemory('{', { bus }).progress).toEqual({});
  const progress: Progress = { level: 1, recent: [{ variationId: 'plain', completed: true, independent: false, mistakeIds: ['wrong-amount'] }] };
  expect(nextLesson(upi, progress)).toBe('upi-zero');
  expect(readMemory(JSON.stringify({ progress: { missing: progress } }), { bus }).progress).toEqual({});
});
