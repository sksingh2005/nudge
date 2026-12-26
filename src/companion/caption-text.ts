import { beatsFor, type Beat } from '@/audio/spoken';
import type { Name } from '@/companion/address';
import type { Caption } from '@/companion/decide';
import type { Language } from '@/i18n/strings';
import { addDays, stepFor, type Attempt } from '@/recipe/attempt';
import { fillGoal } from '@/recipe/describe';

/** The full spoken thought, with today's dates in the caption. No guessed timing. */
export function captionBeats(
  { line, clip, about }: Pick<Caption, 'line' | 'clip' | 'about'>,
  attempt: Attempt,
  language: Language,
  name?: Name,
): Beat[] {
  const isDate = about && stepFor(about.field, attempt).kind === 'date';
  const weekday = isDate ? addDays(attempt.today, Number(about.chosen)).getDay() : undefined;
  return beatsFor(clip, line, fillGoal(line, attempt, language), language, { name, weekday });
}
