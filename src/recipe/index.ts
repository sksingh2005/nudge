import { transfers } from '@/recipe/upi-transfer';
import { balance } from '@/recipe/upi-balance';
import { bus } from '@/recipe/bus';
import { train } from '@/recipe/train';
import { upi } from '@/recipe/upi';
import type { Recipe } from '@/recipe/types';

/** Add a practice app here once its recipe is ready. */
export const recipes: Record<string, Recipe> = Object.fromEntries(
  [bus, train, upi, ...transfers, balance].map((recipe) => [recipe.id, recipe]),
);

export function findRecipe(id: string): Recipe | undefined {
  return Object.hasOwn(recipes, id) ? recipes[id] : undefined;
}
