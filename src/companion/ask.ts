import type { Attempt } from '@/recipe/attempt';
import type { Session } from '@/session/session';
import type { Name } from '@/companion/address';
import type { ReplyId } from '@/companion/replies';
import type { Language } from '@/i18n/strings';
import type { Value } from '@/recipe/types';

export type Turn = { heard: string; text: string; signature: string };
export type LastSaid = { clip: string } | { text: string; signature: string };

/** Only the server rebuilds the screen facts. */
export type AskContext = {
  history?: Turn[];
  lastSaid?: LastSaid;
  learnerChoices?: string[];
  /** What the companion was saying when the learner cut in, only to remove it from the recording. */
  spoken?: string;
  recipeId: string;
  variationId: string;
  language: Language;
  /** What the learner asked to be called. */
  name?: Name;
  /** The learner's own date, as YYYY-MM-DD. */
  today: string;
  screen: string;
  calendar?: number;
  choices: Record<string, Value>;
};

export type AskResult =
  | { kind: 'acknowledge' }
  | { kind: 'pace'; pace: 'slow' | 'normal' }
  | { kind: 'independent' }
  | { kind: 'help'; heard: string }
  /** A live answer. `signature` lets /api/speak read out this text and no other. */
  | { kind: 'answer'; heard: string; text: string; signature: string; stream?: boolean }
  | { kind: 'reply'; heard?: string; reply: ReplyId }
  /** Say the last line again. */
  | { kind: 'repeat'; heard: string }
  /** The answer failed, so say where to look on this screen. */
  | { kind: 'hint'; heard: string };

/** Refresh quiet recordings after 24 seconds. Allow speech up to 28 seconds. */
export const quietLimit = 24_000;
export const recordingLimit = 28_000;

export function askContext({ recipe, variationId, today }: Attempt, session: Session, language: Language): AskContext {
  const two = (part: number) => String(part).padStart(2, '0');
  // History survives removal and replacement. Only send choices still shown on the screen.
  const chosen = new Set<string>();
  for (const event of session.events) {
    if (event.type === 'chose' && session.choices[event.field] === event.value) chosen.add(event.field);
  }
  return {
    recipeId: recipe.id,
    variationId,
    language,
    today: `${today.getFullYear()}-${two(today.getMonth() + 1)}-${two(today.getDate())}`,
    screen: session.screen,
    calendar: session.calendar,
    choices: session.choices,
    learnerChoices: [...chosen],
  };
}
