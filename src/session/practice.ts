import { decide, type Caption } from '@/companion/decide';
import type { Support } from './memory';
import { buildAttempt, findVariation, nextVariation, type Attempt } from '@/recipe/attempt';
import type { Recipe } from '@/recipe/types';
import { findMistakes, needsHint, reduce, startSession, type Session, type SessionAction } from '@/session/session';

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
  support: Support;
  solo: boolean;
  neededHelp: boolean;
  attempt: Attempt;
  session: Session;
  /** Edits drive the usual companion immediately. Back restores the pre-sheet choices and events. */
  beforeFoodEdit?: Session;
  caption: Caption | null;
  counts: Record<string, number>;
  nudges: number;
  hesitation: Hesitation;
};

export type PracticeAction = SessionAction | { type: 'restorePayment'; practice: Practice }
  | { type: 'changeRoute'; variation: string }
  | { type: 'startNext'; variation?: string; support?: Support }
  | { type: 'support'; level: Support }
  | { type: 'saveFoodEdit' }
  | { type: 'replayHelp' }
  | { type: 'nudge'; stage: 1 | 2 };

export function startPractice(recipe: Recipe, variationId: string, today: Date, support: Support = 1): Practice {
  const attempt = buildAttempt(recipe, variationId, today);
  return { support, solo: support === 3, neededHelp: false,
    attempt, session: startSession(attempt), caption: null, counts: {}, nudges: 0, hesitation: {} };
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

export function needsBusDateReminder({ support, session, attempt }: Pick<Practice, 'support' | 'session' | 'attempt'>) {
  return support === 1 && attempt.busMode === 'teach' && session.screen === 'bus' &&
    findMistakes(session, attempt).some(rule => rule.mistakeId === 'wrong-date');
}

export function practiceReducer(practice: Practice, action: PracticeAction): Practice {
  if (action.type === 'restorePayment') return { ...action.practice, neededHelp: true };
  if (action.type === 'saveFoodEdit') return { ...practice, beforeFoodEdit: undefined };
  if (action.type === 'arrive' && practice.attempt.recipe.picture === 'food' && action.screen !== practice.session.screen) {
    const original = practice.beforeFoodEdit;
    const session = original ? { ...original, screen: practice.session.screen } : practice.session;
    practice = { ...practice, session, beforeFoodEdit: action.foodSheet ? session : undefined };
  }
  const { attempt, session, caption } = practice;
  if (action.type === 'replayHelp') return { ...practice, solo: false, neededHelp: true };
  if (action.type === 'support') {
    return { ...practice, support: action.level,
      solo: action.level === 3 && (practice.solo || session.screen === 'goal'),
      neededHelp: practice.neededHelp || (session.screen !== 'goal' && action.level < practice.support) };
  }
  if (action.type === 'changeRoute') {
    if (attempt.busMode !== 'explore' || session.screen !== 'date' || !action.variation.startsWith('explore-') ||
        !findVariation(attempt.base, action.variation)) return practice;
    // A different route has a new inventory. Only the travel day transfers.
    const fresh = startPractice(attempt.base, action.variation, attempt.today, practice.support);
    return { ...fresh, counts: practice.counts, session: { ...fresh.session, screen: 'date', choices: { date: session.choices.date } } };
  }
  if (action.type === 'startNext') {
    return { ...startPractice(attempt.base, action.variation ?? nextVariation(attempt), attempt.today, action.support), counts: practice.counts };
  }
  const nudging = action.type === 'nudge';
  if (nudging && action.stage !== practice.nudges + 1) return practice;
  if (nudging && practice.support === 3) return practice;
  let next = nudging ? session : reduce(session, action, attempt);
  const step = attempt.recipe.steps.find(s => s.id === next.screen);
  const review = step?.kind === 'review' || step?.kind === 'confirm';
  const deferred = practice.support === 3 && review && action.type === 'arrive';
  const remindDate = session.screen === 'date' && needsBusDateReminder({ ...practice, session: next });
  const quietBus = (attempt.busMode === 'task' || attempt.busMode === 'explore') && practice.support > 1 &&
    (step?.kind === 'date' || step?.kind === 'trip' || step?.kind === 'seat') &&
    action.type !== 'unavailable' && !nudging;
  const line = deferred || quietBus ? null : decide(session, next, action, attempt, caption, practice.counts, remindDate);
  if (action.type === 'arrive' && session.screen !== next.screen &&
      (next.screen === 'what-if' || (review && practice.support === 2))) {
    const wrong = findMistakes(next, attempt).filter(rule => !next.explained.includes(rule.mistakeId));
    if (wrong.length) next = { ...next, explained: [...next.explained, ...wrong.map(rule => rule.mistakeId)],
      events: [...next.events, ...wrong.map(({ mistakeId }) => ({ type: 'mistake' as const, mistakeId }))] };
  }
  const key = line !== caption && line?.rotation;
  const counts = key ? { ...practice.counts, [key]: (practice.counts[key] ?? 0) + 1 } : practice.counts;
  const nudges = nudging ? action.stage : next.screen !== session.screen ? 0 : practice.nudges;
  return { ...practice, session: next, caption: line, counts, nudges, hesitation: observe(practice, next, action),
    neededHelp: practice.neededHelp || (nudging && action.stage === 2) };
}
