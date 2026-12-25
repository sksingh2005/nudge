import type { Line, LineId, Recipe, SpokenLanguage } from '@/recipe/types';

/** The voice for each language. Roopa has no Marathi in this model, so Marathi has its own speaker. */
export const voices: Record<SpokenLanguage, { code: string; speaker: string }> = {
  hi: { code: 'hi-IN', speaker: 'roopa_hi_companion' },
  mr: { code: 'mr-IN', speaker: 'ishita_mr_conversational' },
};

export type Recording = { clip: string; language: SpokenLanguage; speaker: string; text: string };

export const goalClip = (recipeId: string) => `${recipeId}/goal`;

export const ruleClip = (recipeId: string, mistakeId: string, line: LineId) =>
  `${recipeId}/${mistakeId}/${line}`;

/** Every recording that a recipe needs. scripts/make-audio.mjs makes them, and a test checks them. */
export function recordingsFor({ id, goal, rules }: Recipe): Recording[] {
  const lines: [clip: string, line: Line][] = [
    [goalClip(id), goal.line],
    ...rules.flatMap((rule) =>
      (Object.keys(rule.lines) as LineId[]).map(
        (line): [string, Line] => [ruleClip(id, rule.mistakeId, line), rule.lines[line]],
      ),
    ),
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
