import { intervene } from './memory';
import type { Practice } from './practice';
import { reduce, shouldSpeakUp, type SessionAction } from './session';

/** Resolve a shortcut against the actual first step, including safety variations. */
export function launchTarget(
  practice: Practice,
  selection?: string,
): { screen: string; action?: SessionAction } {
  const { attempt, session } = practice;
  const [first, next] = attempt.recipe.steps;
  const browse = { screen: first.id };
  if (!selection || !next) return browse;
  if (first.kind === 'pay-home') return selection === first.target ? { screen: next.id } : browse;
  if (first.kind !== 'choose' || !first.options.some((option) => option.id === selection)) return browse;
  // Only the menu can confirm switching restaurants with an existing meal.
  if (first.field === 'restaurant' && session.choices.dish && selection !== session.choices.restaurant)
    return browse;
  const action = { type: 'choose', field: first.field, value: selection } as const;
  const selected = { ...reduce(session, action, attempt), screen: first.id };
  // The second product is a comparison page with its own explanation.
  const explainHere =
    first.field !== 'product' &&
    intervene({ ...practice, session: selected }) &&
    shouldSpeakUp(selected, attempt);
  return { screen: explainHere ? first.id : next.id, action };
}
