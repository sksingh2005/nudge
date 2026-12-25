import type { Language } from '@/i18n/strings';
import { addDays, stepFor, type Attempt } from '@/recipe/attempt';
import type { Text, Value } from '@/recipe/types';

const locales: Record<Language, string> = { hi: 'hi-IN', mr: 'mr-IN', en: 'en-IN' };

export function datePart(
  date: Date,
  language: Language,
  options: Pick<Intl.DateTimeFormatOptions, 'weekday' | 'month' | 'year'>,
) {
  // Marathi would switch to its own digits, while prices stay in 0 to 9.
  return new Intl.DateTimeFormat(`${locales[language]}-u-nu-latn`, options).format(date);
}

/** "Saturday, 26 December", built from parts because phones order them differently. */
export function formatDate(date: Date, language: Language) {
  const weekday = datePart(date, language, { weekday: 'long' });
  return `${weekday}, ${date.getDate()} ${datePart(date, language, { month: 'long' })}`;
}

export const formatInr = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

/** How a choice reads on screen, such as a bus name or a full date. */
export function describe(field: string, value: Value, attempt: Attempt, language: Language) {
  const step = stepFor(field, attempt);
  switch (step.kind) {
    case 'date':
      return formatDate(addDays(attempt.today, Number(value)), language);
    case 'trip':
      return step.trips.find(({ id }) => id === value)?.name[language] ?? '';
    case 'seat':
      return String(value);
  }
}

/** Puts values into a line's {placeholders}. An unknown one stays visible, so a test can catch it. */
export function fill(text: Text, language: Language, values: Record<string, string> = {}) {
  return text[language].replace(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);
}

/** Fills a goal line, where {date} means the date that meets the goal. */
export function fillGoal(text: Text, attempt: Attempt, language: Language) {
  const values = Object.entries(attempt.wants).map(([field, value]) => [
    field,
    describe(field, value, attempt, language),
  ]);
  return fill(text, language, Object.fromEntries(values));
}
