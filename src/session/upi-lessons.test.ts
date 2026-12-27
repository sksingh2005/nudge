import { formsOf } from '@/recipe/attempt';
import { upi } from '@/recipe/upi';
import { brief } from '@/companion/brief';
import { recipes } from '@/recipe';
import { payee } from '@/recipe/describe';
import { balance } from '@/recipe/upi-balance';
import { transfers } from '@/recipe/upi-transfer';
import { readContext } from '@/server/read-context';
import { practiceReducer, startPractice, type Practice, type PracticeAction } from '@/session/practice';
import { canOpen, findMistakes, totalInr } from '@/session/session';

const day = new Date(2026, 11, 26);
const run = (p: Practice, ...actions: PracticeAction[]) => actions.reduce(practiceReducer, p);
const arrive = (screen: string): PracticeAction => ({ type: 'arrive', screen });
const choose = (field: string, value: string | number): PracticeAction => ({ type: 'choose', field, value });
const explain: PracticeAction = { type: 'explain' };
const read = (recipeId: string, variationId: string, choices: object, screen: string) =>
  readContext(JSON.stringify({ recipeId, variationId, choices, screen, language: 'en', today: '2026-12-26' }));

describe.each([...transfers, balance])('$id', (recipe) => {
  it.each(recipe.variations)('finishes $id and describes each page without private entries', ({ id }) => {
    let p = startPractice(recipes[recipe.id], id, day);
    expect(p.attempt.recipe.steps[0].kind).toBe('pay-home');
    for (const step of p.attempt.recipe.steps) {
      expect(canOpen(step.id, p.session, p.attempt)).toBe(true);
      p = run(p, arrive(step.id));
      expect(p.caption).toBeTruthy();
      if (step.kind === 'pay-home') {
        for (const about of Object.keys(step.says).filter((key) => key !== step.target)) {
          const told = run(p, { type: 'say', about });
          expect(told.session).toBe(p.session);
          expect(told.caption?.line).toBe(step.says[about]);
        }
      }
      if ('field' in step) p = run(p, choose(step.field, p.attempt.wants[step.field]));
      expect(read(recipe.id, id, p.session.choices, step.id)).not.toBeNull();
      for (const lang of ['hi', 'mr', 'en'] as const) {
        const text = brief(p.attempt, p.session, lang);
        expect(text).not.toMatch(/1234|112233|@seekho|SKHO|undefined|NaN|[{}]/);
        if (step.kind === 'pin') expect(text).toContain('never enter a PIN to RECEIVE');
      }
    }
    expect(findMistakes(p.session, p.attempt)).toEqual([]);
    expect(totalInr(p.session, p.attempt)).toBe(p.attempt.wants.amount ?? 0);
  });

  it('refuses raw identifiers and PINs in the reducer and at the server', () => {
    const id = recipe.variations[1].id;
    const p = startPractice(recipe, id, day);
    const field = recipe === balance ? 'caller' : 'recipient';
    for (const [key, value] of [
      [field, '1122334455'],
      [field, 'meena@seekho'],
      [field, 112233445566],
      [field, 'SKHO0000042'],
      ['pin', '1234'],
      ['mobile', '1122334455'],
    ] as const) {
      expect(run(p, choose(key, value)).session).toBe(p.session);
      expect(read(recipe.id, id, { [key]: value }, p.attempt.recipe.steps[0].id)).toBeNull();
    }
  });
});

describe.each(transfers)('$id name check', (recipe) => {
  it('explains a mismatch twice, shows the other person, then permits correction', () => {
    let p = startPractice(recipe, recipe.variations[1].id, day);
    expect(p.attempt.initial.recipient).toBe('other');
    expect(canOpen('amount', p.session, p.attempt)).toBe(false);
    p = run(p, arrive('recipient'), choose('recipient', 'other'), explain);
    expect(p.caption?.clip).toContain('wrong-person/first');
    p = run(p, arrive('amount'), choose('amount', p.attempt.wants.amount), arrive('review'));
    expect(p.caption?.clip).toContain('wrong-person/review');
    expect(payee(p.attempt, p.session.choices, 'en')).toBe('Reena');
    p = run(p, arrive('pin'), arrive('what-if'));
    expect(p.caption?.clip).toContain('wrong-person/consequence');
    p = run(
      p,
      { type: 'rewind', mistakeId: 'wrong-person' },
      arrive('recipient'),
      { type: 'editRecipient' },
      choose('recipient', 'meena'),
      arrive('amount'),
      arrive('review'),
      arrive('pin'),
      arrive('done'),
    );
    expect(findMistakes(p.session, p.attempt)).toEqual([]);
    expect(p.caption?.clip).toContain('wrong-person/finishFixed');
    expect(p.session.choices).toEqual({ recipient: 'meena', amount: p.attempt.wants.amount });
  });
  it('also catches a wrong amount', () => {
    const p = run(
      startPractice(recipe, 'plain', day),
      arrive('recipient'),
      choose('recipient', 'meena'),
      arrive('amount'),
      choose('amount', 1),
      explain,
    );
    expect(p.caption?.clip).toContain('wrong-amount/less');
    expect(run(p, arrive('review')).caption?.highlight?.field).toBe('amount');
  });
});

it('warns before the balance PIN, shows the risk, then lets the learner hang up', () => {
  const p = run(
    startPractice(balance, 'balance-call', day),
    arrive('call-home'),
    arrive('call'),
    choose('caller', 'accept'),
    explain,
  );
  expect(p.caption?.clip).toContain('caller-pin/first');
  const pin = run(p, arrive('call-pin'));
  expect(pin.caption?.clip).toContain('caller-pin/review');
  expect(brief(pin.attempt, pin.session, 'en')).not.toContain('leaving');
  const wrong = run(pin, arrive('what-if'));
  expect(wrong.caption?.clip).toContain('caller-pin/consequence');
  const fixed = run(
    wrong,
    { type: 'rewind', mistakeId: 'caller-pin' },
    arrive('call'),
    choose('caller', 'decline'),
    arrive('call-pin'),
    arrive('call-done'),
  );
  expect(fixed.caption?.clip).toContain('caller-pin/finishFixed');
  expect(findMistakes(fixed.session, fixed.attempt)).toEqual([]);
  expect(totalInr(fixed.session, fixed.attempt)).toBe(0);
});

it('keeps all UPI tours, hints, tile replies and variation lines aligned', () => {
  for (const recipe of [upi, ...transfers, balance].flatMap(formsOf)) {
    const lines = [
      recipe.goal.line,
      ...recipe.steps.flatMap(step => [
        step.hint,
        ...Object.values(step.guidance ?? {}).flat(),
        ...('says' in step ? Object.values(step.says ?? {}) : []),
      ]),
      ...recipe.rules.flatMap(rule => Object.values(rule.lines)),
    ];
    for (const line of lines) {
      for (const text of [line.hi, line.mr, line.en]) {
        expect(text).not.toMatch(/[0-9]|\?\?/);
        expect(text.lastIndexOf('{name}, ')).toBeLessThanOrEqual(0);
        const beats = text.split(' | ');
        expect(beats).toHaveLength(line.hi.split(' | ').length);
        for (const beat of beats) expect(beat.split(' ').length).toBeLessThanOrEqual(30);
      }
    }
  }
});
