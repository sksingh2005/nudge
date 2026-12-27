import { decide, type Caption } from '@/companion/decide';
import { buildAttempt, nextVariation, type Attempt } from '@/recipe/attempt';
import type { Recipe } from '@/recipe/types';
import { needsHint, reduce, startSession, type Session, type SessionAction } from '@/session/session';

/** Only counters and the preceding screen id, kept on device for this attempt. */
type Hesitation = {
  previous?: string;
  returns?: number;
  calendars?: number;
  choices?: number;
  unavailable?: number;
};

/** One attempt, and what the companion is saying about it. */
export type Practice = {
  attempt: Attempt;
  session: Session;
  caption: Caption | null;
  counts: Record<string, number>;
  nudges: number;
  hesitation: Hesitation;
};

export type PracticeAction = SessionAction | { type: 'restorePayment'; practice: Practice } | { type: 'startNext' } | { type: 'nudge'; stage: 1 | 2 };

export function startPractice(recipe: Recipe, variationId: string, today: Date): Practice {
  const attempt = buildAttempt(recipe, variationId, today);
  return { attempt, session: startSession(attempt), caption: null, counts: {}, nudges: 0, hesitation: {} };
}

function observe({ hesitation: seen, session, attempt }: Practice, next: Session, action: PracticeAction): Hesitation {
  if (action.type === 'arrive' && session.screen !== next.screen) {
    const returns = seen.previous === next.screen ? (seen.returns ?? 0) + 1 : 0;
    return { previous: session.screen, returns };
  }
  if (action.type === 'nudge' || action.type === 'rewind' || !needsHint(next, attempt)) return {};
  if (action.type === 'calendar' && session.calendar === undefined && next.calendar !== undefined) {
    return { ...seen, calendars: (seen.calendars ?? 0) + 1 };
  }
  if (action.type === 'choose' && session.choices[action.field] !== next.choices[action.field]) {
    return { choices: (seen.choices ?? 0) + 1 };
  }
  if (action.type === 'unavailable') return { ...seen, unavailable: (seen.unavailable ?? 0) + 1 };
  return seen;
}

/** Bring forward only the first hint, after the learner has stopped interacting. */
export function hintWait({ hesitation: seen, nudges }: Practice) {
  if (nudges > 0) return 20_000;
  const repeated = (seen.returns ?? 0) >= 2 || (seen.calendars ?? 0) >= 3 ||
    (seen.choices ?? 0) >= 3 || (seen.unavailable ?? 0) >= 3;
  return repeated ? 10_000 : 20_000;
}

export function practiceReducer(practice: Practice, action: PracticeAction): Practice {
  if (action.type === 'restorePayment') return action.practice;
  const { attempt, session, caption } = practice;
  if (action.type === 'startNext') {
    return { ...startPractice(attempt.base, nextVariation(attempt), attempt.today), counts: practice.counts };
  }
  const nudging = action.type === 'nudge';
  if (nudging && action.stage !== practice.nudges + 1) return practice;
  const next = nudging ? session : reduce(session, action, attempt);
  const line = decide(session, next, action, attempt, caption, practice.counts);
  const key = line !== caption && line?.rotation;
  const counts = key ? { ...practice.counts, [key]: (practice.counts[key] ?? 0) + 1 } : practice.counts;
  const nudges = nudging ? action.stage : next.screen !== session.screen ? 0 : practice.nudges;
  return { attempt, session: next, caption: line, counts, nudges, hesitation: observe(practice, next, action) };
}
