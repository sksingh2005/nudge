import { decide, type Caption } from '@/companion/decide';
import { buildAttempt, nextVariation, type Attempt } from '@/recipe/attempt';
import type { Recipe } from '@/recipe/types';
import { reduce, startSession, type Session, type SessionAction } from '@/session/session';

/** One attempt, and what the companion is saying about it. */
export type Practice = {
  attempt: Attempt;
  session: Session;
  caption: Caption | null;
  counts: Record<string, number>;
  nudges: number;
};

export type PracticeAction = SessionAction | { type: 'startNext' } | { type: 'nudge'; stage: 1 | 2 };

export function startPractice(recipe: Recipe, variationId: string, today: Date): Practice {
  const attempt = buildAttempt(recipe, variationId, today);
  return { attempt, session: startSession(attempt), caption: null, counts: {}, nudges: 0 };
}

export function practiceReducer(practice: Practice, action: PracticeAction): Practice {
  const { attempt, session, caption } = practice;
  if (action.type === 'startNext') {
    return { ...startPractice(attempt.recipe, nextVariation(attempt), attempt.today), counts: practice.counts };
  }
  const nudging = action.type === 'nudge';
  if (nudging && action.stage !== practice.nudges + 1) return practice;
  const next = nudging ? session : reduce(session, action, attempt);
  const line = decide(session, next, action, attempt, caption, practice.counts);
  const key = line !== caption && line?.rotation;
  const counts = key ? { ...practice.counts, [key]: (practice.counts[key] ?? 0) + 1 } : practice.counts;
  const nudges = nudging ? action.stage : next.screen !== session.screen ? 0 : practice.nudges;
  return { attempt, session: next, caption: line, counts, nudges };
}
