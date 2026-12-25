import { captionText } from '@/companion/caption-text';
import type { Language } from '@/i18n/strings';
import { buildAttempt } from '@/recipe/attempt';
import { bus } from '@/recipe/bus';
import { describe as read, fill, fillGoal, formatDate } from '@/recipe/describe';
import { practiceReducer, startPractice, type Practice, type PracticeAction } from '@/session/practice';
import { canOpen, findMistakes, shouldSpeakUp, totalInr, unexplainedMistake } from '@/session/session';

const friday = new Date(2026, 11, 25);
const SATURDAY = 1;
const SUNDAY = 2;
const [{ lines, whatIf }] = bus.rules;

const run = (start: Practice, ...actions: PracticeAction[]) => actions.reduce(practiceReducer, start);
const onDate = (variation = 'plain') =>
  run(startPractice(bus, variation, friday), { type: 'arrive', screen: 'date' });
const choose = (field: string, value: string | number): PracticeAction => ({ type: 'choose', field, value });
const explain: PracticeAction = { type: 'explain' };
const waiting = ({ session, attempt }: Practice) => unexplainedMistake(session, attempt)?.mistakeId;
const speaksUp = ({ session, attempt }: Practice) => shouldSpeakUp(session, attempt);

describe('dates', () => {
  it.each([0, 1, 2, 3, 4, 5, 6])('finds a Saturday 1 to 7 days ahead, starting %i days later', (shift) => {
    const today = new Date(2026, 11, 25 + shift);
    const { wants, initial } = buildAttempt(bus, 'bus-date', today);
    const date = new Date(2026, 11, 25 + shift + Number(wants.date));
    expect(date.getDay()).toBe(6);
    expect(wants.date).toBeGreaterThanOrEqual(1);
    expect(wants.date).toBeLessThanOrEqual(7);
    expect(initial.date).toBe(Number(wants.date) + 1);
  });

  it('reads the same way in each language, with ordinary digits', () => {
    const date = new Date(2026, 11, 26);
    expect(formatDate(date, 'hi')).toBe('शनिवार, 26 दिसंबर');
    expect(formatDate(date, 'mr')).toBe('शनिवार, 26 डिसेंबर');
    expect(formatDate(date, 'en')).toBe('Saturday, 26 December');
  });
});

describe('Start', () => {
  it('says the goal, with the date in the caption', () => {
    const { caption, attempt } = onDate();
    expect(caption?.clip).toBe('bus/goal');
    expect(captionText(caption!, attempt, 'en')).toContain('on Saturday, 26 December');
  });

  it('is quiet again after the first choice, and on a later return', () => {
    const chosen = run(onDate(), choose('date', SATURDAY));
    expect(chosen.caption).toBeNull();
    const back = run(chosen, { type: 'arrive', screen: 'bus' }, { type: 'arrive', screen: 'date' });
    expect(back.caption).toBeNull();
  });
});

describe('a wrong date', () => {
  it('stays silent about the right one', () => {
    const state = run(onDate(), choose('date', SATURDAY));
    expect(waiting(state)).toBeUndefined();
    expect(state.caption).toBeNull();
  });

  it('is explained once, and points to the right date', () => {
    const wrong = run(onDate(), choose('date', SUNDAY));
    expect(speaksUp(wrong)).toBe(true);
    expect(wrong.caption).toBeNull();
    const told = run(wrong, explain);
    expect(told.caption).toEqual({
      line: lines.first,
      clip: 'bus/wrong-date/first',
      about: { field: 'date', chosen: SUNDAY },
      highlight: { field: 'date', value: SATURDAY },
    });
    // Continue is free again, even though the date is still wrong.
    expect(waiting(told)).toBeUndefined();
    expect(run(told, explain)).toEqual(told);
  });

  it('is explained in other words the second time', () => {
    const state = run(onDate(), choose('date', SUNDAY), explain, choose('date', 5));
    expect(state.caption).toBeNull();
    expect(run(state, explain).caption?.line).toBe(lines.again);
  });

  it('is praised when the learner notices it first', () => {
    const state = run(onDate(), choose('date', SUNDAY), choose('date', SATURDAY));
    expect(state.caption?.line).toBe(lines.selfCorrected);
    expect(speaksUp(state)).toBe(false);
  });

  it('is not called self-corrected after an explanation', () => {
    const state = run(onDate(), choose('date', SUNDAY), explain, choose('date', SATURDAY));
    expect(state.caption).toBeNull();
  });

  it('waits for Continue when the app filled it in', () => {
    const state = onDate('bus-date');
    expect(speaksUp(state)).toBe(false);
    expect(waiting(state)).toBe('wrong-date');
  });

  it('comes up again after Wapas chalein, with the other choices kept', () => {
    const end = run(
      onDate('bus-date'),
      explain,
      choose('bus', 'neela'),
      { type: 'arrive', screen: 'what-if' },
      { type: 'rewind', mistakeId: 'wrong-date' },
    );
    expect(speaksUp(end)).toBe(false); // Not on the date screen yet.
    const back = run(end, { type: 'arrive', screen: 'date' });
    expect(speaksUp(back)).toBe(true);
    expect(run(back, explain).caption?.line).toBe(lines.again);
    expect(back.session.choices.bus).toBe('neela');
  });
});

describe('every variation', () => {
  it.each(bus.variations.map(({ id }) => id))('%s can be finished without a mistake', (id) => {
    const done = run(
      onDate(id),
      choose('date', SATURDAY),
      choose('bus', 'neela'),
      choose('seat', 4),
      { type: 'arrive', screen: 'ticket' },
    );
    expect(findMistakes(done.session, done.attempt)).toEqual([]);
    expect(canOpen('ticket', done.session, done.attempt)).toBe(true);
    expect(totalInr(done.session, done.attempt)).toBe(390);
    expect(done.caption?.line).toBe(id === 'plain' ? lines.finishRight : lines.finishFixed);
  });

  it('takes turns', () => {
    const second = run(onDate(), { type: 'startNext' });
    expect(second.attempt.variationId).toBe('bus-date');
    expect(second.session.events).toEqual([]);
    expect(run(second, { type: 'startNext' }).attempt.variationId).toBe('plain');
  });
});

it('does not open a step before the choices it needs', () => {
  const { session, attempt } = onDate();
  expect(canOpen('date', session, attempt)).toBe(true);
  expect(canOpen('seat', session, attempt)).toBe(false);
  expect(canOpen('nonsense', session, attempt)).toBe(false);
});

it.each<Language>(['hi', 'mr', 'en'])('leaves no placeholder unfilled in %s', (language) => {
  const { attempt } = onDate();
  const values = {
    chosen: read('date', SUNDAY, attempt, language),
    wanted: read('date', SATURDAY, attempt, language),
    total: '₹390',
  };
  const goal = [bus.goal.short, bus.goal.line, ...bus.goal.facts.map(({ value }) => value)];
  const all = [
    ...goal.map((text) => fillGoal(text, attempt, language)),
    ...[...Object.values(lines), whatIf].map((text) => fill(text, language, values)),
  ];
  all.forEach((text) => expect(text).not.toMatch(/[{}]/));
});
