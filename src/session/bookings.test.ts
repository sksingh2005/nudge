import { brief } from '@/companion/brief';
import { findRecipe } from '@/recipe';
import { describe } from '@/recipe/describe';
import { appointment, gas } from '@/recipe/bookings';
import { compatibleLesson } from '@/recipe/lesson';
import { advancePayment, matches, startPayment } from './payment';
import { practiceReducer, startPractice } from './practice';
import { bookingResult, canOpen, findMistakes, totalInr } from './session';

const today = new Date(2026, 11, 28);

for (const [id, amount] of [['doctor', 350], ['gas', 850], ['cab', 180], ['recharge', 249], ['electricity', 640]] as const) {
  const recipe = findRecipe(id)!;
  test.each(recipe.variations)(id + ' $id reaches the receipt with the reviewed amount', variation => {
    const expectedTotal = id === 'cab' && variation.id === 'soon' ? 230 : amount;
    let p = startPractice(recipe, variation.id, today);
    for (const step of p.attempt.recipe.steps) {
      expect(canOpen(step.id, p.session, p.attempt)).toBe(true);
      p = practiceReducer(p, { type: 'arrive', screen: step.id });
      if (step.kind === 'choose') {
        const value = p.attempt.wants[step.field] ?? 'upi';
        p = practiceReducer(p, { type: 'choose', field: step.field, value });
        expect(p.session.choices[step.field]).toBe(value);
      }
      if (step.kind === 'review') expect(bookingResult(p.session, p.attempt)).toBeUndefined();
      if (step.kind === 'pin') {
        expect(findMistakes(p.session, p.attempt)).toEqual([]);
        const payment = startPayment(p.attempt, p.session, '4821', 'settled', Date.now());
        expect(payment.amount).toBe(expectedTotal);
        expect(matches(advancePayment(payment, 'processing'), p.attempt, p.session)).toBe(true);
      }
    }
    expect(p.session.screen).toBe('receipt');
    expect(totalInr(p.session, p.attempt)).toBe(expectedTotal);
  });
}

test('cash refill requires review, never goes through UPI and stays unpaid on the slip', () => {
  const { attempt, session } = startPractice(gas, 'plain', today);
  const review = { ...session, screen: 'review', choices: { ...attempt.wants, method: 'cod' } };
  expect(bookingResult(review, attempt)).toBe('receipt');
  for (const step of ['pay', 'confirm', 'pin', 'receipt']) expect(canOpen(step, review, attempt)).toBe(false);
  const placed = practiceReducer({ ...startPractice(gas, 'plain', today), session: review }, { type: 'placeOrder' });
  expect(canOpen('receipt', placed.session, attempt)).toBe(true);
  expect(brief(attempt, { ...placed.session, screen: 'receipt' }, 'en')).toContain('No money paid');
  const changed = practiceReducer(placed, { type: 'choose', field: 'refill', value: 'two' });
  expect(totalInr(changed.session, attempt)).toBe(1700);
  expect(bookingResult(changed.session, attempt)).toBe('what-if');
  expect(canOpen('receipt', changed.session, attempt)).toBe(false);
});

for (const recipe of [appointment, gas]) {
  test.each(recipe.variations.slice(1))(recipe.id + ' warns about $id before checkout', variation => {
    const { attempt, session } = startPractice(recipe, variation.id, today);
    const review = { ...session, screen: 'review', choices: { ...attempt.wants, ...session.choices, method: 'upi' } };
    expect(bookingResult(review, attempt)).toBe('what-if');
  });
}

test('an LPG request cannot become a recharge and clinic booking cannot become a refill', () => {
  expect(compatibleLesson('गॅस सिलिंडर बुक करा', 'gas')).toBe(true);
  expect(compatibleLesson('doctor appointment', 'gas')).toBe(false);
  expect(compatibleLesson('gas leak repair', 'gas')).toBe(false);
  expect(compatibleLesson('डॉक्टर की अपॉइंटमेंट', 'doctor')).toBe(true);
});

test('clinic day choices include the actual calendar date across a year boundary', () => {
  const { attempt } = startPractice(appointment, 'plain', new Date(2026, 11, 31));
  expect(describe('day', 'tomorrow', attempt, 'en')).toContain('1 January');
  expect(describe('day', 'later', attempt, 'en')).toContain('2 January');
});
