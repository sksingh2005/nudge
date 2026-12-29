import { across, allLanguages, sarvamCode } from '@/i18n/localize';
import { profiles } from '@/i18n/profiles';
import { address, names, type Name } from '@/companion/address';
import { hindiWords } from '@/companion/hindi';
import { safetyLines } from '@/companion/safety';
import { replies, type ReplyId } from '@/companion/replies';
import { welcomes, type WelcomeId } from '@/companion/welcomes';
import type { Language } from '@/i18n/strings';
import { busLesson, noWindows } from '@/recipe/bus-lessons';
import { formsOf } from '@/recipe/attempt';
import { datePart } from '@/recipe/describe';
import type { Line, LineId, Point, Recipe, SpokenLanguage } from '@/recipe/types';

/** Which recordings ship with the app. */
export function bundled({ language, clip }: Recording) {
  if (language === 'hi' || language === 'mr' || language === 'en') return true;
  // Start promptly, even on a slow connection. Keep the first correction and safety advice local.
  return /^(?:bus\/(?:goal|date\/today\/0(?:\.maa|\.papa)?|wrong-date\/first\.[0-6])|upi\/pin-to-receive\/first|companion\/(?:notHeard|stop|realFraud|retry|welcome\/(?:tap|switch|changed|together|next|return(?:Bus|Done|Solo|Try))))$/.test(clip);
}
export const voices = across(language => ({
  code: sarvamCode(language),
  speaker: language === 'hi' ? 'roopa_hi_companion' : language === 'mr' ? 'ishita_mr_conversational'
    : language === 'en' ? 'aparna_en_companion' : profiles[language].speaker,
}));

export function speechSettings(_text: string, language: SpokenLanguage) {
  const { code, speaker } = voices[language];
  return {
    model: 'bulbul:v4-flash',
    language_code: code,
    speaker,
    pace: 1.0,
    pitch: 0,
    loudness: 1.0,
    enable_preprocessing: true,
    output_audio_codec: 'mp3',
    // Match live speech: a handoff must not also change the audio profile.
    speech_sample_rate: 24_000,
  };
}

// Both ticket recipes use the same checkout and the existing Seekho Pay keypad.
export function voiceOwner(recipe: string, step: string) {
  if (recipe.startsWith('cab-')) return 'cab';
  if (recipe === 'bus' || recipe === 'train') {
    if (step === 'pin') return 'upi';
    if (step === 'pay' || step === 'confirm') return 'checkout';
  }
  return recipe;
}

export function guidanceClip(recipe: string, step: string, cue: string, index: number) {
  const owner = voiceOwner(recipe, step);
  // Checkout repeats the same two beats for the welcome and reminder.
  return [owner, step, owner === 'checkout' ? 'welcome' : cue, index].join('/');
}

export type Recording = { clip: string; language: SpokenLanguage; speaker: string; text: string };

export const goalClip = (recipeId: string) => `${voiceOwner(recipeId, 'goal')}/goal`;

export const ruleClip = (recipeId: string, mistakeId: string, line: LineId) =>
  `${voiceOwner(recipeId, 'rule')}/${mistakeId}/${line}`;

export function hintClip(recipeId: string, stepId: string) {
  const owner = voiceOwner(recipeId, stepId);
  return owner === 'checkout' ? guidanceClip(recipeId, stepId, 'welcome', 0) : `${owner}/hint/${stepId}`;
}

export const replyClip = (reply: ReplyId) => `companion/${reply}`;

export const welcomeClip = (id: WelcomeId) => `companion/welcome/${id}`;

export const saysClip = (recipeId: string, stepId: string, choice: string) =>
  `${voiceOwner(recipeId, stepId)}/${stepId}/says/${choice}`;

export type Beat = { text: string; clip: string; point?: Point };

/**
 * One continuous utterance, so the model hears the whole explanation and keeps
 * its intonation across thoughts. Recipe separators are editing boundaries only.
 * See beatsFor for a line that points at parts of the page.
 */
export function beatsOf(
  clip: string,
  text: string,
  language: Language,
  { name, weekday }: { name?: Name; weekday?: number } = {},
): Beat[] {
  const parts = [clip];
  if (text.includes('{weekday}') && weekday !== undefined) parts.push(String(weekday));
  if (text.includes('{name}') && name) parts.push(name);
  const words = weekday === undefined ? text : text.replaceAll('{weekday}', weekdayName(weekday, language));
  return [{ clip: parts.join('.'), text: address(words.replaceAll(' | ', ' '), name && names[name][language]) }];
}

/**
 * How a line is spoken. One continuous utterance, unless the line points at parts
 * of the page. Then each thought is its own recording, so that the ring moves with the words.
 */
export function beatsFor(
  clip: string,
  { points }: Line,
  text: string,
  language: Language,
  about?: { name?: Name; weekday?: number },
): Beat[] {
  if (!points) return beatsOf(clip, text, language, about);
  return text.split(' | ').flatMap((beat, index) => {
    const [said] = beatsOf(index > 0 ? `${clip}-${index}` : clip, beat, language, about);
    return points[index] ? { ...said, point: points[index] } : said;
  });
}

// 1 January 2023 was a Sunday.
const weekdayName = (weekday: number, language: Language) =>
  datePart(new Date(2023, 0, 1 + weekday), language, { weekday: 'long' });

/** Every recording that the app needs. scripts/make-audio.mjs makes them, and a test checks them. */
export function allRecordings(recipes: Recipe[], languages: readonly Language[] = allLanguages): Recording[] {
  const lines: [clip: string, line: Line][] = [
    ...safetyLines(),
    ...(recipes.some(recipe => recipe.id === 'bus') ?
      [[guidanceClip('bus', 'seat', 'no-windows', 0), noWindows] as [string, Line]] : []),
    ...(Object.keys(replies) as ReplyId[]).map((id): [string, Line] => [replyClip(id), replies[id]]),
    ...(Object.keys(welcomes) as WelcomeId[]).map((id): [string, Line] => [welcomeClip(id), welcomes[id]]),
    ...recipes.flatMap(formsOf).flatMap(recipe => {
      if (recipe.id !== 'bus') return [recipe];
      // Optional exercises are outside the default rotation. Include just their new cues.
      return [recipe, ...['bus-name', 'bus-extra'].map(id => {
        const lesson = busLesson(recipe, id)!;
        return { ...recipe, steps: lesson.steps!.filter(step => step.id === 'city' || step.id === 'insurance'),
          rules: lesson.rules!.filter(rule => rule.mistakeId === id) };
      })];
    }).flatMap(({ id, goal, steps, rules }): [string, Line][] => [
      // A variation's own goal is only shown, because its first screen speaks for itself.
      ...(goal === recipes.find((recipe) => recipe.id === id)?.goal ? [[goalClip(id), goal.line] as [string, Line]] : []),
      ...steps.map((step): [string, Line] => [hintClip(id, step.id), step.hint]),
      ...steps.flatMap((step) =>
        Object.entries(step.guidance ?? {}).flatMap(([cue, lines]) =>
          lines.map((line, i): [string, Line] => [guidanceClip(id, step.id, line === noWindows ? 'no-windows' : cue, i), line]),
        ),
      ),
      ...steps.flatMap((step) => {
        const says =
          'says' in step
            ? Object.entries<Line>(step.says ?? {})
            : step.kind === 'trip'
              ? step.trips.flatMap((trip) => (trip.says ? [[trip.id, trip.says] as const] : []))
              : [];
        return says.map(([choice, line]): [string, Line] => [saysClip(id, step.id, choice), line]);
      }),
      ...rules.flatMap((rule) =>
        (Object.entries(rule.lines) as [LineId, Line][]).map(
          ([line, words]): [string, Line] => [ruleClip(id, rule.mistakeId, line), words],
        ),
      ),
    ]),
  ];
  const made = new Map<string, Recording>();
  for (const [clip, line] of lines) {
    for (const language of languages) {
      // Bulbul sometimes spells out the Latin letters, as "P, I, N".
      const original = line.spoken?.[language] ?? line[language];
      const text = language === 'hi' ? hindiWords(original) : language === 'mr' || language === 'en' ? original.replace(/\bPIN\b/g, 'पिन') : original;
      const days = text.includes('{weekday}') ? [0, 1, 2, 3, 4, 5, 6] : [undefined];
      for (const name of [undefined, ...(Object.keys(names) as Name[])]) {
        for (const weekday of days) {
          for (const beat of beatsFor(clip, line, text, language, { name, weekday })) {
            made.set(`${beat.clip}.${language}`, { ...beat, language, speaker: voices[language].speaker });
          }
        }
      }
    }
  }
  return [...made.values()];
}
