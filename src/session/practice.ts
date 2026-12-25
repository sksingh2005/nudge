import { decide, type Caption } from '@/companion/decide';
import { buildAttempt, nextVariation, type Attempt } from '@/recipe/attempt';
import type { Recipe } from '@/recipe/types';
import { reduce, startSession, type Session, type SessionAction } from '@/session/session';

/** One attempt, and what the companion is saying about it. */
export type Practice = { attempt: Attempt; session: Session; caption: Caption | null };

export type PracticeAction = SessionAction | { type: 'startNext' };

export function startPractice(recipe: Recipe, variationId: string, today: Date): Practice {
  const attempt = buildAttempt(recipe, variationId, today);
  return { attempt, session: startSession(attempt), caption: null };
}

export function practiceReducer(practice: Practice, action: PracticeAction): Practice {
  const { attempt, session, caption } = practice;
  if (action.type === 'startNext') {
    return startPractice(attempt.recipe, nextVariation(attempt), attempt.today);
  }
  const next = reduce(session, action, attempt);
  return { attempt, session: next, caption: decide(session, next, action, attempt, caption) };
}
