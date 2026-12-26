import { brief } from '@/companion/brief';
import { train } from '@/recipe/train';
import { describeRoute } from '@/recipe/describe';
import { readContext } from '@/server/read-context';
import { practiceReducer, startPractice, type PracticeAction } from '@/session/practice';
import { canOpen, findMistakes, shouldSpeakUp, totalInr, unexplainedMistake } from '@/session/session';

const friday = new Date(2026, 11, 25);
const arrive = (screen: string): PracticeAction => ({ type: 'arrive', screen });
const choose = (field: string, value: string | number): PracticeAction => ({ type: 'choose', field, value });
const play = (variation: string, ...actions: PracticeAction[]) =>
  actions.reduce(practiceReducer, startPractice(train, variation, friday));

const journey = [arrive('station'), choose('station', 'rampur'), arrive('date'), choose('date', 1), arrive('trains')];
const passenger = [arrive('passenger'), choose('passenger', 'sunita'), arrive('review')];

it.each(train.variations.map(({ id }) => id))('can book a confirmed Sleeper ticket for Sunita in %s', variation => {
  const { attempt, session, caption } = play(variation,
    ...journey, choose('service', 'nahar-sl'), ...passenger, arrive('pay'), arrive('confirm'), arrive('pin'), arrive('ticket'));
  expect(canOpen('ticket', session, attempt)).toBe(true);
  expect(findMistakes(session, attempt)).toEqual([]);
  expect(totalInr(session, attempt)).toBe(335);
  expect(caption?.clip).toBe('train/train-date/finishRight');
});

it('waits for Search to explain an untouched wrong date, including on the date retry', () => {
  const state = play('train-date', arrive('station'), choose('station', 'rampur'), arrive('date'));
  expect(state.session.choices.date).toBe(2);
  expect(shouldSpeakUp(state.session, state.attempt)).toBe(false);
  expect(unexplainedMistake(state.session, state.attempt)?.mistakeId).toBe('train-date');
  const explained = practiceReducer(state, { type: 'explain' });
  expect(explained.caption?.highlight).toEqual({ field: 'date', value: 1 });
  expect(unexplainedMistake(explained.session, explained.attempt)).toBeUndefined();
});

it('offers either available Sleeper on plain and never praises a change from waitlisted Sleeper to 3A', () => {
  const plain = play('plain', ...journey, choose('service', 'savera-sl'));
  expect(findMistakes(plain.session, plain.attempt)).toEqual([]);
  expect(totalInr(plain.session, plain.attempt)).toBe(300);
  const waitlisted = play('train-waitlist', ...journey, choose('service', 'savera-sl'));
  expect(shouldSpeakUp(waitlisted.session, waitlisted.attempt)).toBe(true);
  expect(unexplainedMistake(waitlisted.session, waitlisted.attempt)?.mistakeId).toBe('train-waitlist');
  const wrongClass = practiceReducer(waitlisted, choose('service', 'savera-3a'));
  expect(wrongClass.caption).toBeNull();
  expect(unexplainedMistake(wrongClass.session, wrongClass.attempt)?.mistakeId).toBe('train-class');
  expect(totalInr(wrongClass.session, wrongClass.attempt)).toBe(755);
});

it('uses the selected station on the journey and keeps the passenger when rewinding a waitlisted ticket', () => {
  const wrongStation = play('plain', arrive('station'), choose('station', 'rampurhat'));
  expect(describeRoute(wrongStation.attempt, wrongStation.session.choices, 'en')).toMatchObject({ to: 'Rampur Hat', toCode: 'RPH' });
  expect(unexplainedMistake(wrongStation.session, wrongStation.attempt)?.mistakeId).toBe('train-name');
  const attempt = play('train-waitlist', ...journey, choose('service', 'savera-sl'), { type: 'explain' }, ...passenger, arrive('pay'), arrive('confirm'), arrive('pin'), arrive('what-if'));
  expect(attempt.caption?.clip).toBe('train/train-waitlist/consequence');
  const corrected = [
    { type: 'rewind', mistakeId: 'train-waitlist' } as const,
    arrive('trains'), choose('service', 'nahar-sl'),
  ].reduce(practiceReducer, attempt);
  expect(corrected.session.choices).toEqual({ station: 'rampur', date: 1, service: 'nahar-sl', passenger: 'sunita' });
  expect(findMistakes(corrected.session, corrected.attempt)).toEqual([]);
});

it('rebuilds the class, actual fare and waitlist from the recipe when the companion is asked', () => {
  const context = { recipeId: 'train', variationId: 'train-waitlist', today: '2026-12-25', language: 'en', screen: 'trains',
    choices: { station: 'rampur', date: 1, service: 'savera-sl' } };
  const rebuilt = readContext(JSON.stringify(context));
  expect(rebuilt).not.toBeNull();
  if (!rebuilt) return;
  const facts = brief(rebuilt.attempt, rebuilt.session, rebuilt.language);
  expect(facts).toContain('WL 24');
  expect(facts).toContain('₹300 total');
  expect(facts).toContain('Nahar Express · Sleeper');
  expect(readContext(JSON.stringify({ ...context, choices: { ...context.choices, service: 'made-up' } }))).toBeNull();
});
