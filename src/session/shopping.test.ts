import { brief } from '@/companion/brief';
import { matchingProducts, shopping } from '@/recipe/shopping';
import { practiceReducer, startPractice, type PracticeAction } from '@/session/practice';
import { canOpen, findMistakes, needsHint, shoppingOrderResult, shoppingReviewAfterEdit, totalInr } from '@/session/session';

const today = new Date(2026, 11, 27);
const arrive = (screen: string): PracticeAction => ({ type: 'arrive', screen });
const choose = (field: string, value: string): PracticeAction => ({ type: 'choose', field, value });
const run = (...actions: PracticeAction[]) => actions.reduce(practiceReducer, startPractice(shopping, 'plain', today));
const finishDetails = [
  arrive('product'), choose('product', 'cotton'), arrive('colour'), choose('colour', 'blue'),
  { type: 'addShoppingItem' }, arrive('quantity'),
] satisfies PracticeAction[];
const saveAddress = [arrive('delivery'), choose('delivery', 'home'), arrive('method')];

it('filters the catalog in the supported scripts and keeps comparison items out of checkout', () => {
  expect(matchingProducts('  COTTON saree ')).toEqual(['cotton']);
  expect(matchingProducts('सुती साडी')).toEqual(['cotton']);
  expect(matchingProducts('साड़ी')).toEqual(['cotton', 'silk']);
  expect(matchingProducts('phone')).toEqual([]);

  const comparison = run(arrive('product'), choose('product', 'silk'), arrive('colour'));
  expect(comparison.caption?.line.en).toContain('over budget');
  expect(canOpen('colour', comparison.session, comparison.attempt)).toBe(true);
  expect(canOpen('quantity', comparison.session, comparison.attempt)).toBe(true);
  expect(canOpen('delivery', comparison.session, comparison.attempt)).toBe(false);
  expect(practiceReducer(comparison, { type: 'addShoppingItem' }).session.shoppingBag).toBeUndefined();
  expect(needsHint(comparison.session, comparison.attempt)).toBe(false);
  expect(brief(comparison.attempt, comparison.session, 'en')).toContain('Replacement within 7 days');
});

it('keeps the item and its quantity in the cart while browsing other products', () => {
  const cart = run(...finishDetails);
  expect(cart.session.shoppingBag).toEqual({ colour: 'blue', quantity: '1' });
  expect(cart.caption?.clip).toBe('shopping/quantity/welcome/0');

  const comparing = run(...finishDetails, choose('quantity', '2'), arrive('product'),
    choose('product', 'silk'), arrive('colour'));
  expect(comparing.session.shoppingBag).toEqual({ colour: 'blue', quantity: '2' });
  const reopened = practiceReducer(comparing, arrive('quantity'));
  expect(reopened.session.choices).toMatchObject({ product: 'cotton', colour: 'blue', quantity: '2' });
  expect(totalInr(reopened.session, reopened.attempt)).toBe(998);
});

it.each([['cod', 'method'], ['upi', 'pin']])(
  'checks out the saved colour after browser Back and Forward with %s',
  (method, paymentScreen) => {
    const draft = run(...finishDetails, arrive('colour'), choose('colour', 'rose'));
    expect(draft.session.choices.colour).toBe('rose');
    const cart = practiceReducer(draft, arrive('quantity'));
    expect(cart.session.choices.colour).toBe('blue');
    expect(cart.session.shoppingBag).toEqual({ colour: 'blue', quantity: '1' });
    const checkout = [...saveAddress, choose('method', method), arrive('colour'), choose('colour', 'rose'), arrive(paymentScreen)]
      .reduce(practiceReducer, cart);
    expect(findMistakes(checkout.session, checkout.attempt)).toEqual([]);
    expect(shoppingOrderResult(checkout.session, checkout.attempt)).toBe('receipt');
  },
);

it('allows an existing checkout to reopen after viewing the comparison listing', () => {
  const comparing = run(...finishDetails, ...saveAddress, choose('method', 'upi'), arrive('product'),
    choose('product', 'silk'), arrive('colour'));
  expect(canOpen('confirm', comparing.session, comparing.attempt)).toBe(true);
  const checkout = practiceReducer(comparing, arrive('confirm'));
  expect(checkout.session.choices).toMatchObject({ product: 'cotton', colour: 'blue', quantity: '1' });
});

it('uses a new colour in checkout when it was added to the cart', () => {
  const cart = run(...finishDetails, arrive('colour'), choose('colour', 'rose'),
    { type: 'addShoppingItem' }, arrive('quantity'));
  expect(cart.session.shoppingBag?.colour).toBe('rose');
  expect(cart.session.choices.colour).toBe('rose');
});

it('empties the cart and requires a fresh delivery and payment choice after re-adding', () => {
  const emptied = run(...finishDetails, ...saveAddress, choose('method', 'cod'),
    arrive('quantity'), { type: 'removeShoppingItem' });
  expect(emptied.session.shoppingBag).toBeUndefined();
  expect(emptied.session.choices).not.toHaveProperty('delivery');
  expect(emptied.session.choices).not.toHaveProperty('method');
  expect(canOpen('delivery', emptied.session, emptied.attempt)).toBe(false);
  const readded = run(...finishDetails, choose('quantity', '2'), { type: 'removeShoppingItem' },
    arrive('colour'), { type: 'addShoppingItem' });
  expect(readded.session.shoppingBag).toEqual({ colour: 'blue', quantity: '1' });
});

it('explains how to recover from an empty search without selecting an item', () => {
  const p = run(arrive('product'), { type: 'say', about: 'searchHelp' });
  expect(p.caption?.line.points).toEqual(['search']);
  expect(p.caption?.line.en).toContain('cotton saree suggestion');
  expect(p.session.choices.product).toBeUndefined();
});

it.each([
  ['rating', 'sixty-four', 'rating'],
  ['price', 'seven hundred and ninety-nine', 'price'],
  ['delivery', 'UPI only', 'delivery'],
  ['returns', 'replacement', 'returns'],
  ['fabric', 'silk', 'details'],
])('explains silk %s without prompting for a hidden colour', (key, fact, point) => {
  const p = run(arrive('product'), choose('product', 'silk'), arrive('colour'),
    { type: 'say', about: `silk-${key}` }, { type: 'nudge', stage: 1 });
  expect(p.caption?.clip).toBe(`shopping/colour/says/silk-${key}`);
  expect(p.caption?.line.en).toContain(fact);
  expect(p.caption?.line.points).toEqual([point]);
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

it('only returns directly to review when an address and a saved bag survive the edit', () => {
  const cart = run(...finishDetails);
  expect(shoppingReviewAfterEdit('quantity', cart.session, cart.attempt)).toBeUndefined();
  const editing = run(...finishDetails, ...saveAddress, choose('method', 'upi'), arrive('quantity'), choose('quantity', '2'));
  expect(shoppingReviewAfterEdit('quantity', editing.session, editing.attempt)?.id).toBe('method');
  const removed = practiceReducer(editing, { type: 'removeShoppingItem' });
  expect(shoppingReviewAfterEdit('quantity', removed.session, removed.attempt)).toBeUndefined();
  const readded = [arrive('colour'), { type: 'addShoppingItem' } as const, arrive('quantity')].reduce(practiceReducer, removed);
  expect(shoppingReviewAfterEdit('quantity', readded.session, readded.attempt)).toBeUndefined();
  expect(readded.session.choices.method).toBeUndefined();
});

it.each(['cod', 'upi'])('returns a changed swatch to %s review without granting a wrong order', method => {
  const draft = run(...finishDetails, ...saveAddress, choose('method', method), arrive('colour'), choose('colour', 'rose'));
  expect(shoppingReviewAfterEdit('colour', draft.session, draft.attempt)?.id).toBe('method');
  const saved = practiceReducer(draft, { type: 'addShoppingItem' });
  const reviewed = practiceReducer(saved, arrive('method'));
  expect(reviewed.session.choices).toMatchObject({ colour: 'rose', quantity: '1', delivery: 'home', method });
  const final = method === 'upi' ? practiceReducer(reviewed, arrive('pin')) : reviewed;
  expect(shoppingOrderResult(final.session, final.attempt)).toBe('what-if');
  expect(canOpen('receipt', final.session, final.attempt)).toBe(false);
});

it('keeps silk in comparison mode even when a complete cotton order is saved', () => {
  const silk = run(...finishDetails, ...saveAddress, arrive('product'), choose('product', 'silk'), arrive('colour'));
  expect(shoppingReviewAfterEdit('colour', silk.session, silk.attempt)).toBeUndefined();
  expect(silk.session.shoppingBag).toEqual({ colour: 'blue', quantity: '1' });
});
