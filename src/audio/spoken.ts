import { address, names, type Name } from '@/companion/address';
import { replies, type ReplyId } from '@/companion/replies';
import type { Language } from '@/i18n/strings';
import { datePart } from '@/recipe/describe';
import type { Line, LineId, Recipe, SpokenLanguage } from '@/recipe/types';

/** The voice for each language. Roopa has no Marathi in this model, so Marathi has its own speaker. */
export const voices: Record<SpokenLanguage, { code: string; speaker: string }> = {
  hi: { code: 'hi-IN', speaker: 'roopa_hi_companion' },
  mr: { code: 'mr-IN', speaker: 'ishita_mr_conversational' },
  en: { code: 'en-IN', speaker: 'aparna_en_companion' },
};

export function speechSettings(text: string, language: SpokenLanguage) {
  const { code, speaker } = voices[language];
  return {
    model: 'bulbul:v4-flash',
    language_code: code,
    speaker,
    pace: text.includes('?') ? 0.94 : 0.97,
    temperature: 0.75,
    enable_preprocessing: true,
    output_audio_codec: 'mp3',
    // The default, 22050, cuts the top off the voice and dulls it.
    speech_sample_rate: 44_100,
  };
}

export const guidanceClip = (recipe: string, step: string, cue: string, index: number) =>
  [recipe, step, cue, index].join('/');

export type Recording = { clip: string; language: SpokenLanguage; speaker: string; text: string };

export const goalClip = (recipeId: string) => `${recipeId}/goal`;

export const ruleClip = (recipeId: string, mistakeId: string, line: LineId) =>
  `${recipeId}/${mistakeId}/${line}`;

export const hintClip = (recipeId: string, stepId: string) => `${recipeId}/hint/${stepId}`;

export const replyClip = (reply: ReplyId) => `companion/${reply}`;

export const saysClip = (recipeId: string, stepId: string, choice: string) =>
  `${recipeId}/${stepId}/says/${choice}`;

export type Beat = { text: string; clip: string };

/**
 * Splits a line into the beats it is spoken in, each with its own recording and caption.
 * Only a beat that holds the name or the weekday needs a recording for each of them.
 */
export function beatsOf(
  clip: string,
  text: string,
  language: Language,
  { name, weekday }: { name?: Name; weekday?: number } = {},
): Beat[] {
  return text.split(' | ').map((beat, index) => {
    const parts = [index > 0 ? `${clip}-${index}` : clip];
    if (beat.includes('{weekday}') && weekday !== undefined) parts.push(String(weekday));
    if (beat.includes('{name}') && name) parts.push(name);
    const words = weekday === undefined ? beat : beat.replace('{weekday}', weekdayName(weekday, language));
    return { clip: parts.join('.'), text: address(words, name && names[name][language]) };
  });
}

// 1 January 2023 was a Sunday.
const weekdayName = (weekday: number, language: Language) =>
  datePart(new Date(2023, 0, 1 + weekday), language, { weekday: 'long' });

/** Every recording that the app needs. scripts/make-audio.mjs makes them, and a test checks them. */
export function allRecordings(recipes: Recipe[]): Recording[] {
  const lines: [clip: string, line: Line][] = [
    ...(Object.keys(replies) as ReplyId[]).map((id): [string, Line] => [replyClip(id), replies[id]]),
    ...recipes.flatMap(({ id, goal, steps, rules }): [string, Line][] => [
      [goalClip(id), goal.line],
      ...steps.map((step): [string, Line] => [hintClip(id, step.id), step.hint]),
      ...steps.flatMap((step) =>
        Object.entries(step.guidance ?? {}).flatMap(([cue, lines]) =>
          lines.map((line, i): [string, Line] => [guidanceClip(id, step.id, cue, i), line]),
        ),
      ),
      ...steps.flatMap((step) => {
        const says =
          step.kind === 'seat'
            ? Object.entries(step.says)
            : step.kind === 'trip'
              ? step.trips.flatMap((trip) => (trip.says ? [[trip.id, trip.says] as const] : []))
              : [];
        return says.map(([choice, line]): [string, Line] => [saysClip(id, step.id, choice), line]);
      }),
      ...rules.flatMap((rule) =>
        (Object.keys(rule.lines) as LineId[]).map(
          (line): [string, Line] => [ruleClip(id, rule.mistakeId, line), rule.lines[line]],
        ),
      ),
    ]),
  ];
  const made = new Map<string, Recording>();
  for (const [clip, line] of lines) {
    for (const language of Object.keys(voices) as SpokenLanguage[]) {
      const text = line.spoken?.[language] ?? line[language];
      const days = text.includes('{weekday}') ? [0, 1, 2, 3, 4, 5, 6] : [undefined];
      for (const name of [undefined, ...(Object.keys(names) as Name[])]) {
        for (const weekday of days) {
          for (const beat of beatsOf(clip, text, language, { name, weekday })) {
            made.set(`${beat.clip}.${language}`, { ...beat, language, speaker: voices[language].speaker });
          }
        }
      }
    }
  }
  return [...made.values()];
}
