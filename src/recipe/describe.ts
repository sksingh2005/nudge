import type { Language } from '@/i18n/strings';
import { addDays, stepFor, type Attempt } from '@/recipe/attempt';
import { railChoice } from '@/recipe/rail';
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

/** Station changes carry over to search, review and the resulting ticket. */
export function describeRoute(attempt: Attempt, choices: Record<string, Value>, language: Language) {
  const { from, to, fromCode, destinationField } = attempt.recipe.route;
  const step = destinationField ? stepFor(destinationField, attempt) : undefined;
  const station = step?.kind === 'choose' ? step.options.find(({ id }) => id === choices[step.field]) : undefined;
  return {
    from: from[language], fromCode,
    to: destinationField === 'city' && station
      ? station.label[language] + ' · ' + station.detail?.[language]
      : station?.label[language] ?? to[language], toCode: station?.code,
  };
}

/** How a choice reads on screen, such as a bus name or a full date. */
export function describe(field: string, value: Value, attempt: Attempt, language: Language) {
  const step = stepFor(field, attempt);
  switch (step.kind) {
    case 'date':
      return formatDate(addDays(attempt.today, Number(value)), language);
    case 'trip':
      return step.trips.find(({ id }) => id === value)?.name[language] ?? '';
    case 'choose':
      if (attempt.recipe.id === 'doctor' && field === 'day' && (value === 'tomorrow' || value === 'later')) {
        const label = step.options.find(option => option.id === value)?.label[language];
        return label + ' · ' + formatDate(addDays(attempt.today, value === 'tomorrow' ? 1 : 2), language);
      }
      return step.options.find(({ id }) => id === value)?.label[language] ?? '';
    case 'rail': {
      const picked = railChoice(step, value);
      return picked ? `${picked.train.name[language]} · ${picked.travelClass.label[language]}` : '';
    }
    case 'seat':
      return String(value);
    case 'amount':
      return formatInr(Number(value));
    case 'recipient':
      return (value === 'other' ? step.other : attempt.recipe.route.to)[language];
    case 'caller':
    case 'request':
      return (value === 'decline' ? step.decline : step.accept)[language];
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

/** The name shown by the practice bank, even if it differs from the goal. */
export function payee(attempt: Attempt, choices: Record<string, Value>, language: Language) {
  const field = attempt.recipe.purchase?.payeeField;
  if (field && choices[field] !== undefined) return describe(field, choices[field], attempt, language);
  if (attempt.recipe.steps.some(step => step.kind === 'pay')) return attempt.recipe.appName[language];
  return choices.recipient ? describe('recipient', choices.recipient, attempt, language) : attempt.recipe.route.to[language];
}

export function purchaseDetails(attempt: Attempt, choices: Record<string, Value>, language: Language) {
  const purchase = attempt.recipe.purchase;
  if (!purchase) return [];
  return attempt.recipe.steps.flatMap(step => {
    if (step.kind !== 'choose' || step.field === purchase.payeeField) return [];
    const picked = step.options.find(option => option.id === choices[step.field]);
    return picked ? [{
      id: step.id,
      label: step.label[language],
      value: describe(step.field, picked.id, attempt, language),
      detail: picked.detail?.[language],
    }] : [];
  });
}
