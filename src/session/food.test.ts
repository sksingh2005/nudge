import { askContext } from '@/companion/ask';
import { readContext } from '@/server/read-context';
import { brief } from '@/companion/brief';
import { captionBeats } from '@/companion/caption-text';
import { food, foodBill } from '@/recipe/food';
import { practiceReducer, startPractice, type PracticeAction } from '@/session/practice';
import { canOpen, findMistakes, foodOrderResult, shouldSpeakUp, totalInr } from '@/session/session';

const arrive = (screen: string): PracticeAction => ({ type: 'arrive', screen });
const choose = (field: string, value: string): PracticeAction => ({ type: 'choose', field, value });
const run = (id: string, ...actions: PracticeAction[]) =>
  actions.reduce(practiceReducer, startPractice(food, id, new Date(2026, 11, 27)));
const menu = [arrive('restaurant'), choose('restaurant', 'kitchen'), arrive('dish')];
const valid = { restaurant: 'kitchen', dish: 'veg', quantity: '2', tip: '0', delivery: 'home', method: 'cod' };

it.each(food.variations)('finishes $id only after a valid review and a deliberate order', ({ id }) => {
  let p = run(id);
  expect(canOpen('review', p.session, p.attempt)).toBe(false);
  for (const [field, value] of Object.entries(valid)) {
    expect(canOpen(field, p.session, p.attempt)).toBe(true);
    p = practiceReducer(p, arrive(field));
    if (field in p.attempt.initial && p.session.choices[field] !== value) {
      expect(shouldSpeakUp(p.session, p.attempt)).toBe(false);
    }
    p = practiceReducer(p, choose(field, value));
  }
  p = practiceReducer(p, arrive('review'));
  expect(totalInr(p.session, p.attempt)).toBe(280);
  expect(foodOrderResult(p.session, p.attempt)).toBe('receipt');
  expect(canOpen('receipt', p.session, p.attempt)).toBe(false);
  p = practiceReducer(p, { type: 'placeOrder' });
  expect(canOpen('receipt', p.session, p.attempt)).toBe(true);
  p = practiceReducer(p, arrive('receipt'));
  expect(p.caption?.line.points).toEqual(['tick']);
  p = practiceReducer(p, { type: 'startNext' });
  expect(p.session.choices.dish).toBeUndefined();
  expect(p.session.orderPlaced).toBeUndefined();
});

it.each([['dish','chicken'], ['quantity','3'], ['tip','30'], ['delivery','office'], ['method','upi']])(
  'explains an overlooked %s, points to its review row and lets the learner correct it', (field, wrong) => {
    const choices = { ...valid, [field]: wrong };
    let p = run('plain', ...Object.entries(choices).flatMap(([k,v]) => [arrive(k), choose(k,v)]), arrive(field));
    expect(shouldSpeakUp(p.session, p.attempt)).toBe(true);
    p = practiceReducer(p, { type: 'explain' });
    expect(p.caption?.highlight?.field).toBe(field);
    p = practiceReducer(p, arrive('review'));
    expect(p.caption?.highlight?.field).toBe(field);
    expect(foodOrderResult(p.session, p.attempt)).toBe('what-if');
    p = practiceReducer(p, { type: 'placeOrder' });
    expect(p.session.orderPlaced).toBeFalsy();
    p = practiceReducer(p, arrive('what-if'));
    expect(p.caption?.clip).toContain('consequence');
    p = practiceReducer(p, { type: 'rewind', mistakeId: 'check-' + field });
    p = practiceReducer(p, arrive(field));
    p = practiceReducer(p, choose(field, String(p.attempt.wants[field])));
    expect(findMistakes(p.session, p.attempt)).toEqual([]);
    expect(p.session.choices).toEqual(valid);
  });

it('uses the current dish count for guidance and clears an emptied cart or a changed restaurant', () => {
  let p = run('food-count', ...menu, choose('dish', 'veg'));
  expect(p.caption?.line.en).toContain('minus');
  p = practiceReducer(p, choose('quantity', '2'));
  expect(p.caption?.line.points).toEqual(['done']);
  expect(p.caption?.line.en).toContain('View cart');
  p = practiceReducer(p, choose('quantity', '1'));
  expect(p.caption?.line.en).toContain('plus');
  p = practiceReducer(p, { type: 'removeMeal' });
  expect(totalInr(p.session, p.attempt)).toBe(0);
  expect(canOpen('quantity', p.session, p.attempt)).toBe(false);
  p = practiceReducer(p, choose('dish', 'veg'));
  p = practiceReducer(p, arrive('restaurant'));
  p = practiceReducer(p, choose('restaurant', 'rice'));
  expect(p.session.choices.dish).toBeUndefined();
});

it.each(['hi', 'mr', 'en'] as const)('keeps %s audio, visual targets and the optional tip in sync', language => {
  const p = run('food-tip', ...menu, choose('dish', 'veg'), choose('quantity','2'), arrive('quantity'), arrive('tip'));
  expect(foodBill(p.session.choices)).toEqual({ items: 250, delivery: 20, packing: 10, tip: 30, total: 310 });
  expect(brief(p.attempt, p.session, language)).toContain('₹310');
  const beats = captionBeats(p.caption!, p.attempt, language);
  expect(beats.map(b => b.point)).toEqual(['choices', 'price']);
  expect(beats[0].clip).not.toEqual(beats[1].clip);
  const fixed = practiceReducer(p, choose('tip', '0'));
  expect(brief(fixed.attempt, fixed.session, language)).toContain('₹280');
});

it('gives live questions the actual cart and stepper controls, even with a saved default', () => {
  const empty = run('food-count', ...menu);
  expect(brief(empty.attempt, empty.session, 'en')).toContain('No dish has been added yet');
  const full = run('food-count', ...menu, choose('dish', 'veg'), arrive('quantity'));
  const facts = brief(full.attempt, full.session, 'en');
  expect(facts).toContain('Tap minus');
  expect(facts).not.toContain('Tap 2');
  expect(facts).toContain('₹405');
  expect(practiceReducer(full, choose('quantity', '-1')).session.choices.quantity).toBe('3');
});

it.each(['remove', 'switch'])('keeps spoken questions available after a cart reset (%s)', action => {
  const cart = run('plain', ...menu, choose('dish', 'veg'), choose('quantity', '2'));
  const p = action === 'remove'
    ? practiceReducer(cart, { type: 'removeMeal' })
    : practiceReducer(practiceReducer(cart, arrive('restaurant')), choose('restaurant', 'rice'));
  const sent = askContext(p.attempt, p.session, 'en');
  expect(sent.learnerChoices).toEqual(['restaurant']);
  expect(readContext(JSON.stringify(sent))?.session.choices).toEqual(p.session.choices);
});

const edit = (screen: string): PracticeAction => ({ type: 'arrive', screen, foodSheet: true });
const fullCart = Object.entries(valid).map(([k,v]) => choose(k,v));

it.each([['tip','30'], ['delivery','office'], ['method','upi']])('cancels %s edits including provisional mistakes on Back', (field, wrong) => {
  const cart = run('plain', ...fullCart, arrive('review'));
  const changed = [edit(field), choose(field, wrong), { type: 'explain' } as const].reduce(practiceReducer, cart);
  expect(changed.caption?.highlight?.field).toBe(field);
  const cancelled = practiceReducer(changed, arrive('review'));
  expect(cancelled.session).toEqual(cart.session);
  expect(cancelled.beforeFoodEdit).toBeUndefined();
  const saved = practiceReducer(practiceReducer(changed, { type: 'saveFoodEdit' }), arrive('review'));
  expect(saved.session.choices).toEqual({ ...valid, [field]: wrong });
  expect(foodOrderResult(saved.session, saved.attempt)).toBe('what-if');
  expect(totalInr(saved.session, saved.attempt)).toBe(field === 'tip' ? 310 : 280);
});

it('keeps a missing address unset when its first selection is cancelled', () => {
  const p = run('plain', ...menu, choose('dish','veg'), arrive('quantity'), edit('delivery'),
    choose('delivery','home'), arrive('quantity'));
  expect(canOpen('method', p.session, p.attempt)).toBe(false);
  expect(p.session.choices.delivery).toBeUndefined();
});
