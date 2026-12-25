import { bus } from '@/recipe/bus';
import type { Recipe } from '@/recipe/types';

/** Add a practice app here once its recipe is ready. */
export const recipes: Record<string, Recipe> = { bus };

export function findRecipe(id: string): Recipe | undefined {
  return Object.hasOwn(recipes, id) ? recipes[id] : undefined;
}
