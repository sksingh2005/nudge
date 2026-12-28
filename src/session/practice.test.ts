import type { Language } from '@/i18n/strings';
import { buildAttempt } from '@/recipe/attempt';
import { captionBeats } from '@/companion/caption-text';
import { bus } from '@/recipe/bus';
import { describe as read, fill, fillGoal, formatDate } from '@/recipe/describe';
import { hintWait, practiceReducer, startPractice, type Practice, type PracticeAction } from '@/session/practice';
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

describe('quiet hints', () => {
  const open: PracticeAction = { type: 'calendar', month: 0 };
  const close: PracticeAction = { type: 'calendar' };
  const buses: PracticeAction = { type: 'arrive', screen: 'bus' };
  const date: PracticeAction = { type: 'arrive', screen: 'date' };

  it('counts calendar openings, not month changes, and leaves the second hint alone', () => {
    const browse = run(onDate(), open, { type: 'calendar', month: 1 }, open, close, open);
    expect(hintWait(browse)).toBe(20000);
    const hesitant = run(browse, close, open);
    expect(hintWait(hesitant)).toBe(10000);
    expect(hintWait(run(hesitant, { type: 'nudge', stage: 1 }))).toBe(20000);
    expect(hintWait(run(hesitant, choose('date', SATURDAY)))).toBe(20000);
    expect(hintWait(run(hesitant, { type: 'startNext' }))).toBe(20000);
  });

  it('allows an ordinary back visit and ignores duplicate arrivals', () => {
    const back = run(onDate(), buses, date, date);
    expect(hintWait(back)).toBe(20000);
    expect(hintWait(run(back, buses))).toBe(10000);
    expect(hintWait(run(back, choose('date', SATURDAY), buses))).toBe(20000);
  });

  it('counts unresolved changes, not tapping the same date or solving the task', () => {
    const first = choose('date', SUNDAY);
    const repeated = run(onDate(), first, first, first);
    expect(hintWait(repeated)).toBe(20000);
    const unsure = run(repeated, choose('date', 3), first);
    expect(hintWait(unsure)).toBe(10000);
    expect(hintWait(run(unsure, choose('date', SATURDAY)))).toBe(20000);
  });

  it('offers the bus hint sooner after several unavailable choices', () => {
    const full: PracticeAction = { type: 'unavailable' };
    expect(hintWait(run(onDate(), buses, full, full, full))).toBe(10000);
  });
});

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
  it('guides an unfinished return but stays quiet on a completed return', () => {
    const first = onDate();
    const back = run(first, { type: 'arrive', screen: 'goal' }, { type: 'arrive', screen: 'date' });
    expect(first.caption?.clip).toBe('bus/date/today/0');
    expect(back.caption?.clip).toBe('bus/date/welcome/0');
    const chosen = run(back, choose('date', SATURDAY));
    expect(chosen.caption?.clip).toBe('bus/date/right/0');
    const busList = run(chosen, { type: 'arrive', screen: 'bus' });
    expect(busList.caption?.clip).toBe('bus/bus/welcome/0');
    expect(run(busList, { type: 'arrive', screen: 'date' }).caption).toBeNull();
  });

  it('stays quiet on a repeated correct tap but still explains repeated mistakes', () => {
    const chosen = run(onDate(), choose('date', SATURDAY));
    expect(run(chosen, choose('date', SATURDAY)).caption).toBeNull();
    const wrong = run(chosen, choose('date', SUNDAY), explain);
    expect(run(wrong, choose('date', SUNDAY), explain).caption?.line).toBe(lines.again);
  });

  it('offers two hints, with the ring only on the second, and stops', () => {
    const first = run(onDate(), { type: 'nudge', stage: 1 });
    expect(first.caption?.clip).toBe('bus/date/stuck/0');
    expect(first.caption?.highlight).toBeUndefined();
    const second = run(first, { type: 'nudge', stage: 2 });
    expect(second.caption?.highlight).toEqual({ field: 'date', value: SATURDAY });
    expect(run(second, { type: 'nudge', stage: 2 })).toBe(second);
    const right = run(onDate(), choose('date', SATURDAY));
    expect(run(right, { type: 'nudge', stage: 1 }).caption).toBe(right.caption);
  });
});

describe('a wrong date', () => {
  it('names the button after a right choice', () => {
    const state = run(onDate(), choose('date', SATURDAY));
    expect(waiting(state)).toBeUndefined();
    expect(state.caption?.line.hi).toContain('बसें खोजिए');
    expect(state.caption?.line.mr).toContain('बस शोधा');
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
    expect(state.caption?.clip).toBe('bus/date/right/0');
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
      { type: 'arrive', screen: 'review' },
      { type: 'arrive', screen: 'pay' },
      { type: 'arrive', screen: 'confirm' },
      { type: 'arrive', screen: 'pin' },
      { type: 'arrive', screen: 'ticket' },
    );
    expect(findMistakes(done.session, done.attempt)).toEqual([]);
    expect(canOpen('ticket', done.session, done.attempt)).toBe(true);
    expect(totalInr(done.session, done.attempt)).toBe(390);
    expect(done.caption?.line).toBe(lines.finishRight);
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
    fill(whatIf, language, values),
    ...Object.values(lines).flatMap((line) =>
      captionBeats({ line, clip: 'x', about: { field: 'date', chosen: SUNDAY } }, attempt, language).map(({ text }) => text)),
  ];
  all.forEach((text) => expect(text).not.toMatch(/[{}]/));
});

it('holds a search on today and only guides the first calendar opening', () => {
  const first = onDate();
  expect(first.session.choices.date).toBe(0);
  expect(speaksUp(first)).toBe(false);
  expect(waiting(first)).toBe('wrong-date');
  const held = run(first, explain);
  expect(waiting(held)).toBeUndefined();
  const open = run(held, { type: 'calendar', month: 0 });
  expect(open.caption?.clip).toBe('bus/date/calendar/0');
  const again = run(open, { type: 'calendar' }, { type: 'calendar', month: 0 });
  expect(again.caption).toBeNull();
  expect(run(again, choose('date', SATURDAY)).session.calendar).toBeUndefined();
});

it('does not count replacing the initial date as correcting a learner mistake', () => {
  const right = run(onDate(), choose('date', SATURDAY));
  expect(right.session.events.map(event => event.type)).toEqual(['chose']);
  expect(right.caption?.clip).toBe('bus/date/right/0');
});

describe('the guide', () => {
  const arrive = (screen: string): PracticeAction => ({ type: 'arrive', screen });
  const clip = (state: Practice) => state.caption?.clip;
  const booked = () => run(onDate(), choose('date', SATURDAY), arrive('bus'), choose('bus', 'neela'), arrive('seat'), choose('seat', 4));

  it('reminds once on search without counting another mistake or losing the bus when correcting', () => {
    const warned = run(onDate('bus-date'), explain);
    const list = run(warned, arrive('bus'));
    expect(clip(list)).toBe('bus/bus/dateReminder/0');
    expect(list.session.events).toEqual(warned.session.events);
    const chosen = run(list, choose('bus', 'neela'));
    expect(clip(chosen)).toBe('bus/bus/says/neela');
    expect(clip(run(chosen, arrive('seat'), arrive('bus')))).not.toBe('bus/bus/dateReminder/0');
    const fixed = run(chosen, arrive('date'), choose('date', SATURDAY), arrive('bus'));
    expect(fixed.session.choices.bus).toBe('neela');
    expect(clip(fixed)).not.toBe('bus/bus/dateReminder/0');
  });

  it.each([2, 3] as const)('defers the date reminder at support level %i', level => {
    const list = run(onDate('bus-date'), { type: 'support', level }, arrive('bus'));
    expect(clip(list)).toBe('bus/bus/welcome/0');
  });

  it('shows the learner around every screen, and says something about every choice', () => {
    const buses = run(onDate(), choose('date', SATURDAY), arrive('bus'));
    expect(clip(buses)).toBe('bus/bus/welcome/0');
    expect(clip(run(buses, choose('bus', 'sooraj')))).toBe('bus/bus/says/sooraj');
    const seats = run(buses, choose('bus', 'neela'), arrive('seat'));
    expect(clip(seats)).toBe('bus/seat/welcome/0');
    expect(clip(run(seats, choose('seat', 4)))).toBe('bus/seat/says/window');
    expect(clip(run(seats, choose('seat', 3)))).toBe('bus/seat/says/aisle');
    expect(clip(run(booked(), arrive('review')))).toBe('bus/review/welcome/0');
  });

  it('says why something taken cannot be chosen, each time, and chooses nothing', () => {
    const seats = run(onDate(), choose('date', SATURDAY), arrive('bus'), choose('bus', 'neela'), arrive('seat'));
    const told = run(seats, { type: 'unavailable' });
    expect(clip(told)).toBe('bus/seat/unavailable/0');
    expect(told.session).toBe(seats.session);
    expect(run(told, { type: 'unavailable' }).caption).not.toBe(told.caption);
  });

  it('does not repeat the tour when the learner comes back', () => {
    expect(run(booked(), arrive('bus')).caption).toBeNull();
    const again = run(booked(), { type: 'startNext' }, arrive('date'), choose('date', SATURDAY), arrive('bus'));
    expect(clip(again)).toBe('bus/bus/welcome/1');
  });

  it('names what is wrong with this date', () => {
    const told = (value: number) => run(onDate(), choose('date', value), explain);
    const text = (state: Practice) => captionBeats(state.caption!, state.attempt, 'hi').map((beat) => beat.text).join(' ');
    expect(text(told(SUNDAY))).toContain('अभी रविवार दिख रहा है');
    expect(text(told(3))).toContain('अभी सोमवार दिख रहा है');
    expect(clip(told(0))).toBe('bus/wrong-date/today');
    expect(clip(told(SATURDAY + 7))).toBe('bus/wrong-date/later');
  });

  it('asks for one more look at a wrong date before paying, and never says that all is well', () => {
    const review = run(onDate(), choose('date', SUNDAY), explain, choose('bus', 'neela'), choose('seat', 4), arrive('review'));
    expect(clip(review)).toBe('bus/wrong-date/review');
    expect(review.caption?.highlight?.field).toBe('date');
    expect(clip(run(review, { type: 'nudge', stage: 1 }))).toBe('bus/wrong-date/review');
    expect(clip(run(review, arrive('what-if')))).toBe('bus/wrong-date/consequence');
  });

  it('offers one quiet hint where any choice is fine', () => {
    const buses = run(onDate(), choose('date', SATURDAY), arrive('bus'));
    const first = run(buses, { type: 'nudge', stage: 1 });
    expect(clip(first)).toBe('bus/bus/stuck/0');
    expect(run(first, { type: 'nudge', stage: 2 }).caption).toBe(first.caption);
    const chosen = run(buses, choose('bus', 'neela'));
    expect(run(chosen, { type: 'nudge', stage: 1 }).caption).toBe(chosen.caption);
  });

  it('uses the name when there is one, and leaves no gap when there is not', () => {
    const first = onDate();
    const beats = (name?: 'maa') => captionBeats(first.caption!, first.attempt, 'en', name);
    expect(beats('maa')).toHaveLength(1);
    expect(beats('maa')[0].clip).toBe('bus/date/today/0.maa');
    const plain = beats()[0].text;
    expect(plain).toMatch(/^We’re going from Lucknow to Rampur on Saturday/);
    expect(beats('maa')[0].text).toBe('Maa, ' + plain[0].toLowerCase() + plain.slice(1));
    expect(beats()[0].clip).toBe('bus/date/today/0');
  });
});
