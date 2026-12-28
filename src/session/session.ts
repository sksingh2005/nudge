import { isChoice, isPossible, stepFor, type Attempt } from '@/recipe/attempt';
import { foodBill } from '@/recipe/food';
import { selectedRail, waitlistPosition } from '@/recipe/rail';
import type { Rule, Value } from '@/recipe/types';

type ShoppingBag = { colour: 'blue' | 'rose'; quantity: '1' | '2' };

const shoppingCheckoutScreens = new Set(['quantity', 'delivery', 'method', 'pay', 'confirm', 'pin', 'receipt', 'what-if']);

export type Session = {
  /** The screen the learner is on. Navigation owns it, and `arrive` reports it here. */
  screen: string;
  /** Month relative to today, only while the date sheet is open. */
  calendar?: number;
  choices: Record<string, Value>;
  shoppingBag?: ShoppingBag;
  orderPlaced?: boolean;
  /** Mistakes already explained for the value chosen now. */
  explained: string[];
  events: SessionEvent[];
};

export type SessionEvent =
  | { type: 'chose'; field: string; value: Value }
  | { type: 'mistake'; mistakeId: string }
  | { type: 'selfCorrected'; mistakeId: string };

export type SessionAction =
  | { type: 'calendar'; month?: number }
  | { type: 'arrive'; screen: string; foodSheet?: boolean }
  | { type: 'removeMeal' }
  | { type: 'placeOrder' }
  | { type: 'addShoppingItem' }
  | { type: 'removeShoppingItem' }
  | { type: 'choose'; field: string; value: Value }
  /** A tap on something taken. It chooses nothing, and the companion says why. */
  | { type: 'editRecipient' }
  | { type: 'unavailable' }
  /** A tap that chooses nothing but has something to explain, such as a tile or a wrong PIN. */
  | { type: 'say'; about: string }
  /** The companion points out the mistake on this screen. */
  | { type: 'explain' }
  /** Back from "what would have happened", to try the wrong step again. */
  | { type: 'rewind'; mistakeId: string };

export function startSession(attempt: Attempt): Session {
  // A look-alike is prefilled locally. It only becomes a choice after verification.
  const choices = { ...attempt.initial };
  delete choices.recipient;
  return { screen: 'goal', choices, explained: [], events: [] };
}

export function reduce(session: Session, action: SessionAction, attempt: Attempt): Session {
  switch (action.type) {
    case 'calendar':
      return { ...session, calendar: action.month };

    case 'arrive': {
      if (session.screen === action.screen) return session;
      const next = { ...session, calendar: undefined, screen: action.screen };
      if (attempt.recipe.picture !== 'shopping' || !shoppingCheckoutScreens.has(action.screen)) return next;
      // Browser history can reopen checkout without going through the cart button.
      const choices = shoppingBagChoices(session);
      if (choices === session.choices) return next;
      const changedRules = attempt.recipe.rules.filter(rule => choices[rule.field] !== session.choices[rule.field]);
      return { ...next, choices,
        explained: session.explained.filter(id => !changedRules.some(rule => rule.mistakeId === id)) };
    }

    case 'removeMeal': {
      if (attempt.recipe.picture !== 'food') return session;
      const choices = { ...session.choices };
      delete choices.dish;
      return { ...session, choices: { ...choices, quantity: '1' }, orderPlaced: false, explained: [] };
    }
    case 'placeOrder':
      if (attempt.recipe.id === 'gas') return bookingResult(session, attempt) === 'receipt' ? { ...session, orderPlaced: true } : session;
      if (attempt.recipe.picture === 'food') return foodOrderResult(session, attempt) === 'receipt' ? { ...session, orderPlaced: true } : session;
      return shoppingOrderResult(session, attempt) === 'receipt' ? { ...session, orderPlaced: true } : session;

    case 'addShoppingItem': {
      const { product, colour } = session.choices;
      if (attempt.recipe.picture !== 'shopping' || session.screen !== 'colour' || product !== 'cotton' ||
          (colour !== 'blue' && colour !== 'rose')) return session;
      const quantity = session.shoppingBag?.quantity ?? '1';
      const shoppingBag: ShoppingBag = { colour, quantity };
      return { ...session, shoppingBag, orderPlaced: false, choices: { ...session.choices, quantity } };
    }

    case 'removeShoppingItem': {
      if (attempt.recipe.picture !== 'shopping' || session.screen !== 'quantity' || !session.shoppingBag) return session;
      const choices = { ...session.choices };
      const clearedFields = ['quantity', 'delivery', 'method'];
      for (const field of clearedFields) delete choices[field];
      const cleared = attempt.recipe.rules.filter(rule => clearedFields.includes(rule.field));
      return { ...session, choices, shoppingBag: undefined, orderPlaced: false,
        explained: session.explained.filter(id => !cleared.some(rule => rule.mistakeId === id)) };
    }

    case 'editRecipient': {
      const choices = { ...session.choices };
      delete choices.recipient;
      return { ...session, choices, explained: session.explained.filter(id => id !== 'wrong-person') };
    }

    case 'choose': {
      const { field, value } = action;
      // Only the lookup outcome may leave the recipient screen. PINs have no choice field.
      if (attempt.recipe.picture === 'maps' || attempt.recipe.picture === 'food' || attempt.recipe.steps.some(step => step.kind === 'pin')) {
        const step = attempt.recipe.steps.filter(isChoice).find(item => item.field === field);
        if (!step || !isPossible(step, value)) return session;
      }
      // A second tap is a fresh turn, even on the same day.
      const events: SessionEvent[] = [...session.events, { type: 'chose', field, value }];
      const next = { ...session, calendar: undefined, choices: { ...session.choices, [field]: value } };
      if (attempt.recipe.picture === 'shopping' || attempt.recipe.picture === 'food' || attempt.recipe.id === 'gas') delete next.orderPlaced;
      if (attempt.recipe.picture === 'food' && field === 'restaurant' && session.choices.restaurant && session.choices.restaurant !== value) {
        delete next.choices.dish;
        next.choices.quantity = '1';
        return { ...next, events, explained: [] };
      }
      if (field === 'quantity' && next.shoppingBag && (value === '1' || value === '2')) {
        next.shoppingBag = { ...next.shoppingBag, quantity: value };
      }
      const rules = attempt.recipe.rules.filter((rule) => rule.field === field);
      const fixed = rules.every(rule => !isBroken(rule, next, attempt));
      for (const rule of rules) {
        // Replacing a default isn't correcting a mistake the learner made.
        const chosen = session.events.some(event => event.type === 'chose' && event.field === field);
        const unnoticed = chosen && isBroken(rule, session, attempt) && !session.explained.includes(rule.mistakeId);
        if (unnoticed && fixed) {
          events.push({ type: 'selfCorrected', mistakeId: rule.mistakeId });
        }
      }
      const stale = rules.map(({ mistakeId }) => mistakeId);
      return { ...next, events, explained: session.explained.filter((id) => !stale.includes(id)) };
    }

    case 'explain': {
      const rule = unexplainedMistake(session, attempt);
      if (!rule) return session;
      const { mistakeId } = rule;
      return {
        ...session,
        explained: [...session.explained, mistakeId],
        events: [...session.events, { type: 'mistake', mistakeId }],
      };
    }

    case 'unavailable':
    case 'say':
      return session;

    case 'rewind':
      return { ...session, explained: session.explained.filter((id) => id !== action.mistakeId) };
  }
}

function shoppingBagChoices({ choices, shoppingBag }: Session): Session['choices'] {
  if (!shoppingBag || (choices.product === 'cotton' && choices.colour === shoppingBag.colour &&
      choices.quantity === shoppingBag.quantity)) return choices;
  return { ...choices, product: 'cotton', ...shoppingBag };
}

/** Every choice that breaks the goal. A field without a choice is not a mistake. */
export function findMistakes(session: Session, attempt: Attempt): Rule[] {
  return attempt.recipe.rules.filter((rule) => isBroken(rule, session, attempt));
}

/** Future setup defaults should not interrupt a lesson before the learner sees them. */
export function visibleMistakes(session: Session, attempt: Attempt): Rule[] {
  const { steps } = attempt.recipe;
  const current = steps.findIndex(({ id }) => id === session.screen);
  return findMistakes(session, attempt).filter(({ field }) => current < 0 ||
    steps.indexOf(stepFor(field, attempt)) <= current ||
    session.events.some(event => event.type === 'chose' && event.field === field));
}

/** A mistake on this screen that the learner has not been told about. Continue waits for it. */
export function unexplainedMistake(session: Session, attempt: Attempt): Rule | undefined {
  // The comparison page has no colour picker to correct.
  if (attempt.recipe.picture === 'shopping' && session.screen === 'colour' && session.choices.product === 'silk') return undefined;
  return findMistakes(session, attempt).find(
    ({ field, mistakeId }) =>
      stepFor(field, attempt).id === session.screen && !session.explained.includes(mistakeId),
  );
}

/**
 * Whether to explain without waiting for Continue. A wrong value that the app
 * filled in is left alone at first, so that the learner can notice it.
 */
export function shouldSpeakUp(session: Session, attempt: Attempt): boolean {
  const rule = unexplainedMistake(session, attempt);
  if (!rule) return false;
  const chosenByLearner = session.events.some(
    (event) => event.type === 'chose' && event.field === rule.field,
  );
  return chosenByLearner || timesMade(rule.mistakeId, session) > 0;
}

/** Whether this screen is waiting for something that a quiet hint could help with. */
export function needsHint(session: Session, attempt: Attempt): boolean {
  // The comparison listing has no colour picker. Give people time to read it.
  if (attempt.recipe.id === 'shopping' && session.screen === 'colour' && session.choices.product === 'silk') return false;
  const step = attempt.recipe.steps.find(({ id }) => id === session.screen);
  if (!step?.guidance?.stuck) return false;
  if (attempt.recipe.picture === 'shopping' && step.id === 'quantity' && !session.shoppingBag) return false;
  if (!('field' in step)) return findMistakes(session, attempt).length === 0;
  if (step.kind === 'rail') return !(step.field in session.choices) ||
    findMistakes(session, attempt).some(rule => rule.field === step.field);
  const wanted = attempt.wants[step.field];
  return wanted === undefined ? !(step.field in session.choices) : session.choices[step.field] !== wanted;
}

export function timesMade(mistakeId: string, { events }: Session) {
  return events.filter((event) => event.type === 'mistake' && event.mistakeId === mistakeId).length;
}

/** False when a link opens a step before the choices it needs. */
export function canOpen(stepId: string, session: Session, attempt: Attempt) {
  const { recipe } = attempt;
  const index = recipe.steps.findIndex(({ id }) => id === stepId);
  let choices = session.choices;
  if (recipe.id === 'gas') {
    if (['pay', 'confirm', 'pin'].includes(stepId) && choices.method !== 'upi') return false;
    if (stepId === 'receipt' && choices.method === 'cod' && !session.orderPlaced) return false;
  }
  if (recipe.picture === 'food') {
    if (stepId === 'receipt' && !session.orderPlaced) return false;
    // Browser history and direct URLs must respect the same review gate as the cart.
    if (['pay', 'confirm', 'pin'].includes(stepId) && findMistakes(session, attempt).length) return false;
  }
  if (recipe.picture === 'shopping' && shoppingCheckoutScreens.has(stepId)) {
    if (stepId === 'quantity') return true;
    if (!session.shoppingBag) return false;
    if (stepId === 'receipt' && !session.orderPlaced) return false;
    if ((stepId === 'pay' || stepId === 'confirm' || stepId === 'pin') && choices.method !== 'upi') return false;
    choices = shoppingBagChoices(session);
  }
  return (
    index >= 0 &&
    recipe.steps.slice(0, index).every((step) => !isChoice(step) || step.field in choices)
  );
}

/** Only an explicitly confirmed cash refill can bypass the payment app. */
export function bookingResult(session: Session, attempt: Attempt) {
  const { id } = attempt.recipe;
  if ((id !== 'gas' && id !== 'doctor') || session.screen !== 'review' || !canOpen('review', session, attempt)) return undefined;
  if (findMistakes(session, attempt).length) return 'what-if';
  if (id === 'gas' && session.choices.method === 'cod') return 'receipt';
  return undefined;
}

export function foodOrderResult(session: Session, attempt: Attempt) {
  if (attempt.recipe.picture !== 'food' || session.orderPlaced) return undefined;
  const online = attempt.recipe.id === 'food-upi';
  if (session.screen !== 'review' && !(online && session.screen === 'pin')) return undefined;
  if (!canOpen(session.screen, session, attempt)) return undefined;
  if (online && session.screen === 'review' && !findMistakes(session, attempt).length) return undefined;
  return findMistakes(session, attempt).length ? 'what-if' : 'receipt';
}

// After an edit, reuse the address only while the saved bag still supports checkout.
export function shoppingReviewAfterEdit(from: string, session: Session, attempt: Attempt) {
  if (attempt.recipe.id !== 'shopping' || (from !== 'quantity' && from !== 'colour')) return;
  if (from === 'colour' && session.choices.product !== 'cotton') return;
  if (canOpen('method', session, attempt)) return stepFor('method', attempt);
}

export function shoppingOrderResult(session: Session, attempt: Attempt) {
  if (attempt.recipe.picture !== 'shopping' || session.orderPlaced) return undefined;
  const placingCashOrder = session.screen === 'method' && session.choices.method === 'cod';
  const payingWithUpi = session.screen === 'pin' && session.choices.method === 'upi';
  if ((!placingCashOrder && !payingWithUpi) || !canOpen(session.screen, session, attempt)) return undefined;
  return findMistakes(session, attempt).length ? 'what-if' : 'receipt';
}

export function totalInr(session: Session, { recipe }: Attempt) {
  if (recipe.picture === 'food') return foodBill(session.choices).total;
  if (recipe.purchase) {
    const step = recipe.steps.find(item => item.kind === 'choose' && item.field === recipe.purchase?.priceField);
    const selected = step?.kind === 'choose' && step.options.find(option => option.id === session.choices[step.field]);
    const price = (selected ? selected.priceInr : undefined) ?? recipe.purchase.total;
    const quantity = recipe.purchase.quantityField;
    return price * (quantity ? Number(session.choices[quantity] ?? 1) : 1);
  }
  return recipe.steps.reduce((total, step) => {
    if (step.kind === 'rail') {
      const picked = step.trains.flatMap(train => train.classes).find(option => option.id === session.choices[step.field]);
      return total + (picked ? picked.priceInr + (recipe.bookingFeeInr ?? 0) : 0);
    }
    if (step.kind === 'amount') return total + Number(session.choices[step.field] ?? 0);
    if (step.kind === 'request') return total + step.amountInr;
    if (recipe.id === 'bus' && step.kind === 'choose' && step.field === 'insurance') {
      return total + (step.options.find(item => item.id === session.choices.insurance)?.priceInr ?? 0);
    }
    if (step.kind !== 'trip') return total;
    const trip = step.trips.find(({ id }) => id === session.choices[step.field]);
    return total + (trip?.priceInr ?? 0);
  }, 0);
}

function isBroken({ field, check }: Rule, session: Session, attempt: Attempt) {
  const { choices } = session;
  if (!(field in choices)) return false;
  if (check?.kind === 'allowed') return !check.values.includes(choices[field]);
  if (check?.kind === 'rail-availability') return waitlistPosition(attempt, choices[field]) !== undefined;
  if (check?.kind === 'rail-class') return selectedRail(attempt, choices)?.travelClass.code !== check.code ||
    totalInr(session, attempt) > check.limitInr;
  return choices[field] !== attempt.wants[field];
}
