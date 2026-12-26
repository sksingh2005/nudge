import type { ChoiceStep, DateRef, Recipe, SeatPlace, Step, Value, Variation } from '@/recipe/types';

/** A recipe with one variation applied and every date worked out for today. */
export type Attempt = {
  recipe: Recipe;
  variationId: string;
  today: Date;
  wants: Record<string, Value>;
  initial: Record<string, Value>;
  railWaitlist?: Variation['railWaitlist'];
};

export function buildAttempt(recipe: Recipe, variationId: string, today: Date): Attempt {
  const variation = recipe.variations.find(({ id }) => id === variationId);
  if (!variation) throw new Error(`${recipe.id} has no variation "${variationId}"`);
  return {
    recipe,
    variationId,
    today,
    wants: resolveAll(recipe.goal.wants, today),
    initial: resolveAll(variation.initial, today),
    railWaitlist: variation.railWaitlist,
  };
}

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
