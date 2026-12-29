import { localized } from '@/i18n/localize';
import type { Text } from '@/recipe/types';

/** What the companion calls the learner. Without one it just says "aap". */
export const names = {
  maa: localized({ hi: 'माँ', mr: 'आई', en: 'Maa' }),
  papa: localized({ hi: 'पापा', mr: 'बाबा', en: 'Papa' }),
} satisfies Record<string, Text>;

export type Name = keyof typeof names;

export const isName = (value: unknown): value is Name => typeof value === 'string' && Object.hasOwn(names, value);

/** Puts the name in, or leaves it out without leaving a comma behind. */
export function address(text: string, name: string | undefined) {
  if (!text.startsWith('{name}, ')) return text;
  if (name) return text.replace('{name}', name);
  const rest = text.slice('{name}, '.length);
  return rest[0].toUpperCase() + rest.slice(1);
}
