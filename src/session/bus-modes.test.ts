import { bus } from '@/recipe/bus';
import { exploreId, nextBusTask } from '@/recipe/bus-journeys';
import { brief } from '@/companion/brief';
import { readContext } from '@/server/read-context';
import { readMemory, remember } from './memory';
import { startPayment, restorePayment } from './payment';
import { practiceReducer, startPractice, type Practice, type PracticeAction } from './practice';
import { findMistakes, totalInr } from './session';

const today = new Date(2026, 11, 28);
const run = (state: Practice, ...actions: PracticeAction[]) => actions.reduce(practiceReducer, state);
const arrive = (screen: string): PracticeAction => ({ type: 'arrive', screen });
const choose = (field: string, value: string | number): PracticeAction => ({ type: 'choose', field, value });
function review(state: Practice) {
  const seat = state.attempt.recipe.steps.find(step => step.kind === 'seat')!;
  const free = Array.from({ length: 28 }, (_, i) => i + 1).find(n => !seat.taken.includes(n))!;
  return run(state, arrive('bus'), choose('bus', 'neela'), arrive('seat'), choose('seat', free), arrive('review'));
}

it('waits for review on a new task and rotates journeys across launches', () => {
  const task = run(startPractice(bus, nextBusTask(), today, 2), arrive('date'), choose('date', 2));
  expect(task.attempt.wants.date).toBe(1);
  expect(task.caption).toBeNull();
  expect(task.session.explained).toEqual([]);
  const checked = review(task);
  expect(checked.caption?.highlight).toEqual({ field: 'date', value: 1 });
  expect(checked.caption?.line.en).not.toContain('Saturday');
  expect(checked.session.explained).toEqual(['wrong-date']);
  const fixed = run(checked, arrive('date'), choose('date', 1), arrive('ticket'));
  expect(findMistakes(fixed.session, fixed.attempt)).toEqual([]);
  const saved = JSON.stringify({ progress: { bus: remember(undefined, fixed) } });
  const next = nextBusTask(readMemory(saved, { bus }).progress.bus.recent);
  const other = startPractice(bus, next, today, 2);
  expect(other.attempt.recipe.route.to.en).toBe('Agra');
  expect(other.attempt.wants.date).toBe(3);
  expect(totalInr(fixed.session, fixed.attempt)).not.toBe(totalInr(fixed.session, other.attempt));
});

it('respects any valid date in Explore, rejects unavailable choices and restores the same checkout', () => {
  const variation = exploreId('delhi', 'jaipur');
  const start = run(startPractice(bus, variation, today, 3), arrive('date'), choose('date', 29));
  expect(start.attempt.wants).toEqual({});
  expect(start.caption).toBeNull();
  const invalid = run(start, choose('date', 30), arrive('bus'), choose('bus', 'hari'), { type: 'unavailable' });
  expect(invalid.session.choices).toEqual({ date: 29 });
  expect(invalid.caption?.line.en).toContain('taken');
  const seat = start.attempt.recipe.steps.find(step => step.kind === 'seat')!;
  expect(run(start, choose('seat', seat.taken[0])).session.choices.seat).toBeUndefined();
  const { attempt, session } = review(start);
  expect(findMistakes(session, attempt)).toEqual([]);
  const payment = startPayment(attempt, session, '4821', 'settled', today.getTime());
  const restored = restorePayment(bus, JSON.stringify({ variation, choices: session.choices, payment, today: today.getTime() }));
  expect(restored?.practice.attempt.recipe.route).toEqual(attempt.recipe.route);
  expect(restored?.practice.session.choices).toEqual(session.choices);
});

it('rebuilds voice context from known routes and does not invent a calendar goal', () => {
  const read = (variationId: string) => readContext(JSON.stringify({
    recipeId: 'bus', variationId, language: 'en', today: '2026-12-28', screen: 'date', choices: { date: 0 },
  }));
  expect(read('explore-delhi-delhi')).toBeNull();
  expect(read('explore-unknown-agra')).toBeNull();
  const { attempt, session } = read('explore-delhi-agra')!;
  const facts = brief(attempt, { ...session, calendar: 0 }, 'en');
  expect(facts).toContain('Delhi → Agra');
  expect(facts).not.toMatch(/Saturday|Rampur|goal month/);
});
