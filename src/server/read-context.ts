import { isSigned } from '@/server/guard';
import { allRecordings } from '@/audio/spoken';
import type { AskContext, Turn } from '@/companion/ask';
import { isName, type Name } from '@/companion/address';
import { strings } from '@/i18n/strings';
import { findRecipe } from '@/recipe';
import { buildAttempt, isChoice, monthIndex, type Attempt } from '@/recipe/attempt';
import { railChoice } from '@/recipe/rail';
import type { ChoiceStep, Value } from '@/recipe/types';
import { startSession, type Session } from '@/session/session';

/** Rebuilds the learner's screen from what the app sent. null when any part does not fit the recipe. */
export function readContext(
  raw: unknown,
): { attempt: Attempt; session: Session; history: Turn[]; lastSaid?: string; language: AskContext['language']; name?: Name } | null {
  if (typeof raw !== 'string' || raw.length > 6_000) return null;
  let sent: Partial<Record<keyof AskContext, unknown>>;
  try {
    sent = JSON.parse(raw) ?? {};
  } catch {
    return null;
  }
  const { recipeId, variationId, language, today, screen, choices } = sent;
  const recipe = typeof recipeId === 'string' ? findRecipe(recipeId) : undefined;
  if (!recipe || !recipe.variations.some(({ id }) => id === variationId)) return null;
  if (typeof language !== 'string' || !Object.hasOwn(strings, language)) return null;
  let lastSaid: string | undefined;
  if (sent.lastSaid !== undefined) {
    const value = sent.lastSaid as Record<string, unknown> | null;
    if (!value || typeof value !== 'object') return null;
    if (typeof value.clip === 'string' && Object.keys(value).length === 1) {
      lastSaid = allRecordings([recipe]).find(line => line.clip === value.clip && line.language === language)?.text;
      if (!lastSaid) return null;
    } else if (Object.keys(value).length === 2 && typeof value.text === 'string' && value.text.length > 0 && value.text.length <= 300 &&
      typeof value.signature === 'string' && isSigned(value.text, language, value.signature)) lastSaid = value.text;
    else return null;
  }
  const { history = [], name } = sent;
  if (name !== undefined && !isName(name)) return null;
  if (!Array.isArray(history) || history.length > 6) return null;
  for (const turn of history) {
    if (!turn || typeof turn !== 'object' || Object.keys(turn).length !== 3 ||
      typeof turn.heard !== 'string' || !turn.heard.trim() || turn.heard.length > 500 ||
      typeof turn.text !== 'string' || !turn.text.trim() || turn.text.length > 300 ||
      typeof turn.signature !== 'string' || turn.signature.length !== 43 ||
      !isSigned(turn.text, language, turn.signature)) return null;
  }
  const date = typeof today === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(today) : null;
  if (!date || !choices || typeof choices !== 'object') return null;

  const known = ['goal', 'what-if', ...recipe.steps.map(({ id }) => id)];
  if (typeof screen !== 'string' || !known.includes(screen)) return null;

  const fits: Record<string, Value> = {};
  for (const step of recipe.steps.filter(isChoice)) {
    const value = (choices as Record<string, unknown>)[step.field];
    if (value === undefined) continue;
    if (!isPossible(step, value)) return null;
    fits[step.field] = value;
  }

  const attempt = buildAttempt(
    recipe,
    variationId as string,
    new Date(Number(date[1]), Number(date[2]) - 1, Number(date[3])),
  );
  const learnerChoices = sent.learnerChoices ?? [];
  if (!Array.isArray(learnerChoices) || learnerChoices.length > recipe.steps.length ||
    learnerChoices.some(field => typeof field !== 'string' || !Object.hasOwn(fits, field))) return null;
  const { calendar } = sent;
  const step = recipe.steps.find(item => item.id === screen);
  if (calendar !== undefined && (step?.kind !== 'date' || typeof calendar !== 'number' ||
      !Number.isInteger(calendar) || calendar < 0 || calendar > monthIndex(attempt.today, step.days - 1))) return null;
  return {
    attempt,
    history,
    lastSaid,
    name,
    session: { ...startSession(attempt), screen, calendar, choices: fits,
      events: learnerChoices.map(field => ({ type: 'chose' as const, field, value: fits[field] })) },
    language: language as AskContext['language'],
  };
}

function isPossible(step: ChoiceStep, value: unknown): value is Value {
  const isWhole = typeof value === 'number' && Number.isInteger(value);
  switch (step.kind) {
    case 'date':
      return isWhole && value >= 0 && value < step.days;
    case 'trip':
      return step.trips.some(({ id }) => id === value);
    case 'choose':
      return step.options.some(({ id }) => id === value);
    case 'rail':
      return typeof value === 'string' && railChoice(step, value) !== undefined;
    case 'seat':
      return isWhole && value >= 1 && value <= step.rows * 4;
  }
}
