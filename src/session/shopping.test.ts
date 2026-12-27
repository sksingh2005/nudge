import { brief } from '@/companion/brief';
import { matchingProducts, shopping } from '@/recipe/shopping';
import { practiceReducer, startPractice, type PracticeAction } from '@/session/practice';
import { canOpen, shoppingOrderResult, totalInr } from '@/session/session';

const today = new Date(2026, 11, 27);
const arrive = (screen: string): PracticeAction => ({ type: 'arrive', screen });
const choose = (field: string, value: string): PracticeAction => ({ type: 'choose', field, value });
const run = (...actions: PracticeAction[]) => actions.reduce(practiceReducer, startPractice(shopping, 'plain', today));
const finishDetails = [
  arrive('product'), choose('product', 'cotton'), arrive('colour'), choose('colour', 'blue'), arrive('quantity'),
];
const saveAddress = [arrive('delivery'), choose('delivery', 'home'), arrive('method')];

it('filters the catalog in the supported scripts and keeps comparison items out of checkout', () => {
  expect(matchingProducts('  COTTON saree ')).toEqual(['cotton']);
  expect(matchingProducts('सुती साडी')).toEqual(['cotton']);
  expect(matchingProducts('साड़ी')).toEqual(['cotton', 'silk']);
  expect(matchingProducts('phone')).toEqual([]);

  const comparison = run(arrive('product'), choose('product', 'silk'), arrive('colour'));
  expect(comparison.caption?.line.en).toContain('over budget');
  expect(canOpen('colour', comparison.session, comparison.attempt)).toBe(true);
  expect(canOpen('quantity', comparison.session, comparison.attempt)).toBe(false);
  expect(brief(comparison.attempt, comparison.session, 'en')).toContain('Replacement within 7 days');
});

it('explains the exact product facts and offers an offline replay for the return policy', () => {
  const p = run(arrive('product'), choose('product', 'cotton'), arrive('colour'), { type: 'say', about: 'returns' });
  expect(p.caption?.clip).toBe('shopping/colour/says/returns');
  const facts = brief(p.attempt, p.session, 'en');
  expect(facts).toContain('128 ratings');
  expect(facts).toContain('COD available');
  expect(facts).toContain('Return within 7 days');
});

it.each(['cod', 'upi'])('uses the correct checkout and receipt for %s', method => {
  let p = run(...finishDetails, choose('quantity', '1'), ...saveAddress, choose('method', method));
  const canSee = (screen: string) => canOpen(screen, p.session, p.attempt);
  expect(canSee('receipt')).toBe(false);
  expect(canSee('confirm')).toBe(method === 'upi');
  expect(canSee('pin')).toBe(method === 'upi');
  if (method === 'upi') {
    expect(shoppingOrderResult(p.session, p.attempt)).toBeUndefined();
    p = practiceReducer(p, arrive('pin'));
  }
  expect(shoppingOrderResult(p.session, p.attempt)).toBe('receipt');
  p = practiceReducer(p, { type: 'placeOrder' });
  expect(canSee('receipt')).toBe(true);
  expect(shoppingOrderResult(p.session, p.attempt)).toBeUndefined();
  p = practiceReducer(p, arrive('receipt'));
  const facts = brief(p.attempt, p.session, 'en');
  expect(facts).toContain(method === 'cod' ? 'nothing is due now' : 'UPI payment of ₹499');
});

it('uses the chosen quantity for the total and explains an over-budget order before retrying', () => {
  let p = run(...finishDetails, choose('quantity', '2'), ...saveAddress, choose('method', 'cod'));
  expect(totalInr(p.session, p.attempt)).toBe(998);
  expect(shoppingOrderResult(p.session, p.attempt)).toBe('what-if');
  p = practiceReducer(p, { type: 'placeOrder' });
  expect(canOpen('receipt', p.session, p.attempt)).toBe(false);
  p = practiceReducer(p, arrive('quantity'));
  p = practiceReducer(p, choose('quantity', '1'));
  p = practiceReducer(p, arrive('method'));
  expect(totalInr(p.session, p.attempt)).toBe(499);
  expect(shoppingOrderResult(p.session, p.attempt)).toBe('receipt');
});
