import { replies, type ReplyId } from '@/companion/replies';
import type { Line, LineId, Recipe, SpokenLanguage } from '@/recipe/types';

/** The voice for each language. Roopa has no Marathi in this model, so Marathi has its own speaker. */
export const voices: Record<SpokenLanguage, { code: string; speaker: string }> = {
  hi: { code: 'hi-IN', speaker: 'roopa_hi_companion' },
  mr: { code: 'mr-IN', speaker: 'ishita_mr_conversational' },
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
      ...rules.flatMap((rule) =>
        (Object.keys(rule.lines) as LineId[]).map(
          (line): [string, Line] => [ruleClip(id, rule.mistakeId, line), rule.lines[line]],
        ),
      ),
    ]),
  ];
  return lines.flatMap(([clip, line]) =>
    (Object.keys(voices) as SpokenLanguage[]).map((language) => ({
      clip,
      language,
      speaker: voices[language].speaker,
      text: line.spoken?.[language] ?? line[language],
    })),
  );
}
