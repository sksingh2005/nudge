import { buildAttempt, isPossible, seatPlace, stepFor } from '@/recipe/attempt';
import { bus } from '@/recipe/bus';
import { cities, exploreId, type City } from '@/recipe/bus-journeys';
import { train } from '@/recipe/train';
import { describeRoute } from '@/recipe/describe';
import { practiceReducer, startPractice } from './practice';
import { canOpen, findMistakes, startSession, totalInr } from './session';

const today = new Date(2026, 11, 28);
const pairs = Object.keys(cities) as City[];
const routes = pairs.flatMap(from => pairs.filter(to => to !== from).map(to => exploreId(from, to)));

it.each(['plain', 'bus-date', 'bus-moved', 'bus-seat', 'bus-name', 'bus-extra', 'task-jaipur', 'task-delhi', ...routes])(
  'has a valid booking for %s', id => {
    const attempt = buildAttempt(bus, id, today);
    const session = startSession(attempt);
    const seats = stepFor('seat', attempt);
    const seat = Array.from({ length: 28 }, (_, i) => i + 1).find(n => isPossible(seats, n))!;
    expect(seat).toBeDefined();
    if (id === 'bus-seat') for (let n = 1; n <= 28; n++) {
      if (seatPlace(n) === 'window') expect(isPossible(seats, n)).toBe(false);
    }
    session.choices = { date: 0, ...attempt.wants, bus: 'neela', seat };
    expect(canOpen('ticket', session, attempt)).toBe(true);
    expect(findMistakes(session, attempt)).toEqual([]);
    expect(totalInr(session, attempt)).toBeGreaterThan(0);
    if (id === 'bus-name') {
      session.choices.city = 'hp';
      expect(describeRoute(attempt, session.choices, 'en').to).toContain('Himachal');
      expect(findMistakes(session, attempt)[0].mistakeId).toBe(id);
    }
    if (id === 'bus-extra') {
      expect(totalInr(session, attempt)).toBe(390);
      session.choices.insurance = attempt.initial.insurance;
      expect(totalInr(session, attempt)).toBe(439);
      expect(findMistakes(session, attempt)[0].mistakeId).toBe(id);
    }
  });

it('changes Explore inventory while preserving the day', () => {
  let practice = startPractice(bus, 'explore-jaipur-delhi', today, 3);
  practice = practiceReducer(practice, { type: 'arrive', screen: 'date' });
  practice = practiceReducer(practice, { type: 'choose', field: 'date', value: 4 });
  practice = practiceReducer(practice, { type: 'changeRoute', variation: 'explore-delhi-jaipur' });
  expect(practice.session.choices).toEqual({ date: 4 });
  expect(practice.attempt.recipe.route.to.en).toBe('Jaipur');
});

it.each(train.variations.map(v => v.id))('recovers a confirmed Sleeper for %s', id => {
  const attempt = buildAttempt(train, id, today);
  const session = startSession(attempt);
  session.choices = { ...attempt.wants, service: 'savera-3a', passenger: 'meena', station: 'rampurhat' };
  expect(findMistakes(session, attempt).map(r => r.mistakeId)).toEqual(expect.arrayContaining(['train-name', 'train-class', 'train-passenger']));
  if (id === 'train-waitlist') {
    session.choices.service = 'savera-sl';
    expect(findMistakes(session, attempt).some(r => r.mistakeId === id)).toBe(true);
  }
  session.choices = { ...attempt.wants };
  expect(findMistakes(session, attempt)).toEqual([]);
  expect(totalInr(session, attempt)).toBe(335);
});

it('keeps alternative bus hints consistent with the inventory and order', () => {
  let moved = startPractice(bus, 'bus-moved', today);
  moved = practiceReducer(moved, { type: 'arrive', screen: 'bus' });
  moved = practiceReducer(moved, { type: 'nudge', stage: 1 });
  expect(moved.caption?.clip).toBe('bus/hint/bus');
  let full = startPractice(bus, 'bus-seat', today);
  full = practiceReducer(full, { type: 'arrive', screen: 'seat' });
  expect(full.caption?.clip).toBe('bus/seat/no-windows/0');
  full = practiceReducer(full, { type: 'unavailable' });
  expect(full.caption?.clip).toBe('bus/seat/unavailable/0');
  full = practiceReducer(full, { type: 'choose', field: 'seat', value: 3 });
  expect(full.caption?.line.en).not.toMatch(/window/);
});
