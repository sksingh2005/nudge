import type { Point } from '@/recipe/types';
import { ta } from './ta';
import { te } from './te';
import { bn } from './bn';
import { kn } from './kn';
import { ml } from './ml';
import { gu } from './gu';
import { pa } from './pa';
import { or } from './or';

export const catalogs = { ta, te, bn, kn, ml, gu, pa, or };
export type Additional = keyof typeof catalogs;
export type Language = 'hi' | 'mr' | 'en' | Additional;
export const added = Object.keys(catalogs) as Additional[];
export const allLanguages: Language[] = ['hi', 'mr', 'en', ...added];

export function across<T>(make: (language: Language) => T) {
  return Object.fromEntries(allLanguages.map(l => [l, make(l)])) as Record<Language, T>;
}

// Keep the optional address and highlight boundaries outside the translator.
export function translate(en: string, language: Additional) {
  const dictionary: Record<string, string> = catalogs[language];
  return en.split(' | ').map(part => {
    const prefix = part.startsWith('{name}, ') ? '{name}, ' : '';
    const key = part.slice(prefix.length).trim();
    const value = dictionary[key] ?? key;
    return prefix + value + (part.endsWith(' ') ? ' ' : '');
  }).join(' | ');
}

export function localized<T extends { hi: string; mr: string; en: string; points?: Point[] }>(line: T) {
  const extra = Object.fromEntries(added.map(l => [l, translate(line.en, l)])) as Record<Additional, string>;
  return { ...line, ...extra };
}

export function screens<T extends Record<string, string>>(source: T) {
  return Object.fromEntries(added.map(l => [
    l, Object.fromEntries(Object.entries(source).map(([id, text]) => [id, translate(text, l)])),
  ])) as Record<Additional, T>;
}

export function isLanguage(value: unknown): value is Language {
  return allLanguages.some(code => code === value);
}

// Bulbul and recorded questions use od-IN. Realtime transcription, dates and accessibility use or-IN.
export const sarvamCode = (language: Language) => language === 'or' ? 'od-IN' : language + '-IN';
