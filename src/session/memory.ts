import { findVariation } from '@/recipe/attempt';
import type { Recipe } from '@/recipe/types';
import type { Practice } from './practice';
import { findMistakes } from './session';

export type Support = 1 | 2 | 3;
export type Visit = {
  variationId: string;
  mistakeIds: string[];
  completed: boolean;
  independent: boolean;
};
export type Progress = { level: Support; recent: Visit[] };
export type Memory = { last?: string; progress: Record<string, Progress>; slow?: boolean };

export function nextLesson(recipe: Recipe, progress?: Progress) {
  const recent = progress?.recent ?? [];
  const last = recent.at(-1);
  const mistake = last?.mistakeIds.at(-1);
  const variations = recipe.variations;
  if (mistake && recipe.id === 'bus' && findVariation(recipe, mistake)) return mistake;
  if (mistake) {
    const field = recipe.rules.find(rule => rule.mistakeId === mistake)?.field;
    const match = variations.find(v => v.id === mistake) ??
      variations.slice(1).find(v => v.rules?.some(rule => rule.mistakeId === mistake) ||
        (field && Object.hasOwn(v.initial, field) && v.initial[field] !== variations[0].initial[field]));
    if (match) return match.id;
  }
  const unseen = variations.find(v => !recent.some(run => run.variationId === v.id));
  const index = variations.findIndex(v => v.id === last?.variationId);
  return unseen?.id ?? variations[(index + 1) % variations.length].id;
}

export function remember(previous: Progress | undefined, practice: Practice): Progress {
  const { attempt, session, support, neededHelp, solo } = practice;
  const completed = session.screen !== 'what-if';
  const mistakes = session.events.flatMap(e => e.type === 'mistake' ? [e.mistakeId] : []);
  for (const rule of findMistakes(session, attempt)) {
    if (!session.explained.includes(rule.mistakeId)) mistakes.push(rule.mistakeId);
  }
  const repeated = new Set(mistakes).size < mistakes.length;
  const advance = completed && !mistakes.length && !neededHelp;
  const level = repeated ? (support === 3 ? 2 : 1) : advance ? (support === 1 ? 2 : 3) : support;
  const visit = {
    variationId: attempt.variationId, mistakeIds: mistakes.slice(-12), completed,
    independent: completed && solo && !mistakes.length && !neededHelp,
  };
  return { level, recent: [...(previous?.recent ?? []), visit].slice(-5) };
}

/** Wait until review only if there is a review still ahead. */
export function intervene({ support, attempt, session }: Practice) {
  if (support === 1) return true;
  if (support === 3) return false;
  const steps = attempt.recipe.steps;
  const index = steps.findIndex(step => step.id === session.screen);
  return !steps.slice(index + 1).some(step => step.kind === 'review' || step.kind === 'confirm');
}

/** Rebuild only known fields. Never carry arbitrary stored data into the next write. */
export function readMemory(raw: string | null, recipes: Record<string, Recipe>): Memory {
  const progress: Memory['progress'] = {};
  try {
    const data = JSON.parse(raw ?? '{}');
    for (const recipe of Object.values(recipes)) {
      const item = data?.progress?.[recipe.id];
      if (!item || ![1, 2, 3].includes(item.level) || !Array.isArray(item.recent)) continue;
      const recent: Visit[] = [];
      for (const run of item.recent.slice(-5)) {
        const variation = findVariation(recipe, run?.variationId);
        if (!variation || !Array.isArray(run.mistakeIds) || typeof run.completed !== 'boolean') continue;
        const rules = variation.rules ?? recipe.rules;
        recent.push({ variationId: variation.id, completed: run.completed, independent: run.independent === true,
          mistakeIds: run.mistakeIds.slice(-12).filter((id: unknown) => rules.some(rule => rule.mistakeId === id)) });
      }
      if (recent.length) progress[recipe.id] = { level: item.level, recent };
    }
    const last = typeof data?.last === 'string' && Object.hasOwn(progress, data.last) ? data.last : undefined;
    return { progress, last, slow: data?.slow === true };
  } catch {
    return { progress: {} };
  }
}
