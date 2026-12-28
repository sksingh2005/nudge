import { appointment, gas } from '@/recipe/bookings';
import { generatedCab } from '@/recipe/lesson';
import { maps } from '@/recipe/maps';
import { cab } from '@/recipe/cab';
import { food, foodUpi } from '@/recipe/food';
import { transfers } from '@/recipe/upi-transfer';
import { balance } from '@/recipe/upi-balance';
import { bus } from '@/recipe/bus';
import { electricity, recharge } from '@/recipe/purchases';
import { shopping } from '@/recipe/shopping';
import { train } from '@/recipe/train';
import { upi } from '@/recipe/upi';
import type { Recipe } from '@/recipe/types';

/** Add a practice app here once its recipe is ready. */
export const recipes: Record<string, Recipe> = Object.fromEntries(
  [bus, train, upi, ...transfers, balance, recharge, electricity, shopping, food, foodUpi, cab, maps, appointment, gas].map((recipe) => [recipe.id, recipe]),
);

export function findRecipe(id: string): Recipe | undefined {
  return Object.hasOwn(recipes, id) ? recipes[id] : generatedCab(id);
}
