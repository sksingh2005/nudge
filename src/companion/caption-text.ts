import type { Caption } from '@/companion/decide';
import type { Language } from '@/i18n/strings';
import type { Attempt } from '@/recipe/attempt';
import { describe, fill, fillGoal } from '@/recipe/describe';

/** The caption as the learner reads it, with today's dates in place. */
export function captionText({ line, about }: Caption, attempt: Attempt, language: Language) {
  if (!about) return fillGoal(line, attempt, language);
  const { field, chosen } = about;
  return fill(line, language, {
    chosen: describe(field, chosen, attempt, language),
    wanted: describe(field, attempt.wants[field], attempt, language),
  });
}
