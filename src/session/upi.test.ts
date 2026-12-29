import { mentionsFraud } from '@/companion/fraud';
import { captionBeats } from '@/companion/caption-text';
import type { Language } from '@/i18n/strings';
import { fill, fillGoal } from '@/recipe/describe';
import { upi } from '@/recipe/upi';
import { advancePayment, startPayment } from '@/session/payment';
import { practiceReducer, startPractice, type Practice, type PracticeAction } from '@/session/practice';
import { canOpen, findMistakes, shouldSpeakUp, totalInr, unexplainedMistake } from '@/session/session';

const friday = new Date(2026, 11, 25);
const run = (start: Practice, ...actions: PracticeAction[]) => actions.reduce(practiceReducer, start);
const begin = (variation = 'plain') => startPractice(upi, variation, friday);
const arrive = (screen: string): PracticeAction => ({ type: 'arrive', screen });
const pay = (value: number): PracticeAction => ({ type: 'choose', field: 'amount', value });
const answer = (value: string): PracticeAction => ({ type: 'choose', field: 'request', value });
const say = (about: string): PracticeAction => ({ type: 'say', about });
const explain: PracticeAction = { type: 'explain' };
const clip = ({ caption }: Practice) => caption?.clip;
const mistakes = ({ session, attempt }: Practice) => findMistakes(session, attempt).map(({ mistakeId }) => mistakeId);

describe('paying a shop', () => {
  it('is guided from the first page to the receipt', () => {
    let state = begin();
    for (const screen of ['home', 'scan', 'amount']) {
      state = run(state, arrive(screen));
      expect(clip(state)).toBe(`upi/${screen}/welcome/0`);
    }
    state = run(state, pay(250));
    expect(clip(state)).toBe('upi/amount/right/0');
    for (const screen of ['review', 'pin']) {
      state = run(state, arrive(screen));
      expect(clip(state)).toBe(`upi/${screen}/welcome/0`);
    }
    state = run(state, arrive('done'));
    expect(clip(state)).toBe('upi/wrong-amount/finishRight');
    expect(mistakes(state)).toEqual([]);
    expect(totalInr(state.session, state.attempt)).toBe(250);
  });

  it('explains every tile without changing anything', () => {
    const home = run(begin(), arrive('home'));
    for (const tile of ['mobile', 'balance', 'history']) {
      const told = run(home, say(tile));
      expect(clip(told)).toBe(`upi/home/says/${tile}`);
      expect(told.session).toBe(home.session);
      expect(run(told, say(tile)).caption).not.toBe(told.caption);
    }
  });

  it('says whether a wrong amount is too large or too small', () => {
    const amount = run(begin(), arrive('amount'));
    expect(clip(run(amount, pay(2500), explain))).toBe('upi/wrong-amount/more');
    expect(clip(run(amount, pay(25), explain))).toBe('upi/wrong-amount/less');
  });

  it('asks for one more look at a wrong amount, then shows what would have happened', () => {
    const review = run(begin(), arrive('amount'), pay(2500), explain, arrive('review'));
    expect(clip(review)).toBe('upi/wrong-amount/review');
    expect(review.caption?.highlight?.field).toBe('amount');
    expect(clip(run(review, arrive('pin'), arrive('what-if')))).toBe('upi/wrong-amount/consequence');
    const fixed = run(review, arrive('amount'), pay(250), arrive('review'), arrive('pin'), arrive('done'));
    expect(clip(fixed)).toBe('upi/wrong-amount/finishFixed');
  });

  it('lets the learner notice an extra zero that was already there', () => {
    const state = run(begin('upi-zero'), arrive('home'), arrive('scan'), arrive('amount'));
    expect(shouldSpeakUp(state.session, state.attempt)).toBe(false);
    expect(unexplainedMistake(state.session, state.attempt)?.mistakeId).toBe('wrong-amount');
    const corrected = run(state, pay(250), arrive('review'), arrive('pin'), arrive('done'));
    expect(mistakes(corrected)).toEqual([]);
    expect(totalInr(corrected.session, corrected.attempt)).toBe(250);
    expect(clip(corrected)).toMatch(/^upi\/wrong-amount\/finish/);
  });

  it('settles a pending shop payment without changing its reference or amount', () => {
    const { attempt, session } = run(begin(), arrive('home'), arrive('scan'), arrive('amount'),
      pay(250), arrive('review'), arrive('pin'));
    const payment = startPayment(attempt, session, '4821', 'pending', friday.getTime());
    const pending = advancePayment(payment, 'processing');
    expect(pending.phase).toBe('pending');
    const settled = advancePayment(pending, 'pending');
    expect(settled).toMatchObject({ phase: 'settled', amount: 250, reference: payment.reference });
    expect(advancePayment(settled, 'pending')).toBe(settled);
  });

  it('explains a wrong PIN and records nothing', () => {
    const pin = run(begin(), pay(250), arrive('pin'));
    const told = run(pin, say('wrongPin'));
    expect(clip(told)).toBe('upi/pin/says/wrongPin');
    expect(told.session).toBe(pin.session);
  });
});

describe('a request that calls itself a refund', () => {
  const notice = () => run(begin('upi-collect'), arrive('notice'));

  it('comes second, and the ordinary payment comes back after it', () => {
    const second = run(begin(), { type: 'startNext' });
    expect(second.attempt.variationId).toBe('upi-collect');
    expect(second.attempt.recipe.steps[0].id).toBe('notice');
    const third = run(second, { type: 'startNext' });
    expect(third.attempt.recipe.steps[0].id).toBe('home');
    expect(third.session.choices).toEqual({ amount: 2500 });
  });

  it('finishes when the learner declines', () => {
    expect(clip(notice())).toBe('upi/notice/welcome/0');
    const safe = run(notice(), answer('decline'), arrive('safe'));
    expect(mistakes(safe)).toEqual([]);
    expect(clip(safe)).toBe('upi/pin-to-receive/finishRight');
  });

  it('explains the PIN button, warns again at the PIN, and shows the money leaving', () => {
    const told = run(notice(), answer('accept'), explain);
    expect(clip(told)).toBe('upi/pin-to-receive/first');
    expect(told.caption?.highlight).toEqual({ field: 'request', value: 'decline' });
    const pin = run(told, arrive('notice-pin'));
    expect(clip(pin)).toBe('upi/pin-to-receive/review');
    expect(canOpen('safe', pin.session, pin.attempt)).toBe(true);
    expect(totalInr(pin.session, pin.attempt)).toBe(2000);
    expect(clip(run(pin, arrive('what-if')))).toBe('upi/pin-to-receive/consequence');
    expect(clip(run(told, answer('decline'), arrive('safe')))).toBe('upi/pin-to-receive/finishFixed');
  });

  it('answers "is this fraud?", but still hears a real report', () => {
    expect(mentionsFraud('क्या यह फ्रॉड है?', true)).toBe(false);
    expect(mentionsFraud('क्या यह फ्रॉड है?')).toBe(true);
    expect(mentionsFraud('मेरे साथ फ्रॉड हो गया', true)).toBe(true);
    expect(mentionsFraud('माझ्यासोबत फ्रॉड झाला', true)).toBe(true);
  });
});

it.each<Language>(['hi', 'mr', 'en'])('leaves no placeholder unfilled in %s', (language) => {
  for (const { id } of upi.variations) {
    const { attempt } = begin(id);
    const { goal, rules, steps } = attempt.recipe;
    const [{ field, whatIf }] = rules;
    const texts = [
      ...[goal.short, goal.line, ...goal.facts.map(({ value }) => value)].map((text) => fillGoal(text, attempt, language)),
      fill(whatIf, language, { chosen: 'a', wanted: 'b', total: '₹2,500' }),
      ...[
        ...steps.flatMap((step) => [step.hint, ...Object.values(step.guidance ?? {}).flat()]),
        ...rules.flatMap(({ lines }) => Object.values(lines)),
      ].flatMap((line) =>
        captionBeats({ line, clip: 'x', about: { field, chosen: attempt.wants[field] } }, attempt, language).map(({ text }) => text)),
    ];
    texts.forEach((text) => expect(text).not.toMatch(/[{}|]/));
  }
});
