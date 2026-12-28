import { railChoice } from '@/recipe/rail';
import { busVariation } from './bus-journeys';
import type { ChoiceStep, DateRef, Recipe, SeatPlace, Step, Value, Variation } from '@/recipe/types';

/** A recipe with one variation applied and every date worked out for today. */
export type Attempt = {
  busMode?: 'teach' | 'task' | 'explore';
  /** With the variation's own goal, steps and rules in place. */
  recipe: Recipe;
  /** As it was written, for building the next attempt. */
  base: Recipe;
  variationId: string;
  today: Date;
  wants: Record<string, Value>;
  initial: Record<string, Value>;
  railWaitlist?: Variation['railWaitlist'];
};

export function findVariation(recipe: Recipe, id: string) {
  return recipe.variations.find(v => v.id === id) ?? (recipe.id === 'bus' ? busVariation(recipe, id) : undefined);
}

export function buildAttempt(recipe: Recipe, variationId: string, today: Date): Attempt {
  const variation = findVariation(recipe, variationId);
  if (!variation) throw new Error(`${recipe.id} has no variation "${variationId}"`);
  const applied = { ...recipe, ...parts(variation) };
  return {
    busMode: recipe.id !== 'bus' ? undefined : variationId.startsWith('task-') ? 'task' :
      variationId.startsWith('explore-') ? 'explore' : 'teach',
    recipe: applied,
    base: recipe,
    variationId,
    today,
    wants: resolveAll(applied.goal.wants, today),
    initial: resolveAll(variation.initial, today),
    railWaitlist: variation.railWaitlist,
  };
}

const parts = ({ id: _id, initial: _initial, ...own }: Variation) => own;

/** The recipe in every form that a learner can meet. */
export const formsOf = (recipe: Recipe): Recipe[] => [
  recipe,
  ...recipe.variations.filter(({ steps }) => steps).map((variation) => ({ ...recipe, ...parts(variation) })),
];

/** Takes the variations in order, then starts again. */
export function nextVariation({ recipe, variationId }: Attempt) {
  const index = recipe.variations.findIndex(({ id }) => id === variationId);
  return recipe.variations[(index + 1) % recipe.variations.length].id;
}

export const isChoice = (step: Step): step is ChoiceStep => 'field' in step;

/** Two seats on each side of the aisle, so 1, 4, 5, 8 and so on are by a window. */
export const seatPlace = (seat: number): SeatPlace => (seat % 4 < 2 ? 'window' : 'aisle');

export function stepFor(field: string, { recipe }: Attempt) {
  const step = recipe.steps.find((each) => isChoice(each) && each.field === field);
  if (!step) throw new Error(`${recipe.id} has no step for "${field}"`);
  return step as ChoiceStep;
}

export function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function resolveAll(values: Record<string, Value | DateRef>, today: Date) {
  return Object.fromEntries(
    Object.entries(values).map(([field, value]) => [
      field,
      typeof value === 'object' ? daysUntil(value, today) : value,
    ]),
  );
}

function daysUntil({ weekday, plusDays = 0 }: DateRef, today: Date) {
  return ((weekday - today.getDay() + 6) % 7) + 1 + plusDays;
}

/** Calendar months from the one containing today, including across a new year. */
export function monthIndex(today: Date, offset: number) {
  const date = addDays(today, offset);
  return 12 * (date.getFullYear() - today.getFullYear()) + date.getMonth() - today.getMonth();
}

/** The same choice allowlist protects local events and server context. */
export function isPossible(step: ChoiceStep, value: unknown): value is Value {
  const isWhole = typeof value === 'number' && Number.isInteger(value);
  switch (step.kind) {
    case 'date':
      return isWhole && value >= 0 && value < step.days;
    case 'trip':
      return step.trips.some(({ id, available }) => available && id === value);
    case 'choose':
      return step.options.some(({ id }) => id === value);
    case 'rail':
      return typeof value === 'string' && railChoice(step, value) !== undefined;
    case 'seat':
      return isWhole && value >= 1 && value <= step.rows * 4 && !step.taken.includes(value);
    case 'amount':
      return isWhole && value >= 1 && value <= 99_999;
    case 'recipient':
      return value === 'meena' || value === 'other';
    case 'caller':
    case 'request':
      return value === 'accept' || value === 'decline';
  }
}
