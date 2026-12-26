import { existsSync, readFileSync } from 'node:fs';

import { allRecordings, speechSettings } from '@/audio/spoken';
import { recipes } from '@/recipe';
import type { Line } from '@/recipe/types';

const made: Record<string, { speaker: string; text: string }> = JSON.parse(
  readFileSync('assets/audio/recordings.json', 'utf8'),
);
const needed = allRecordings(Object.values(recipes));

// If one of these fails after a change of words, run: pnpm make-audio
it.each(needed.map((each) => [`${each.clip}.${each.language}`, each] as const))(
  '%s is recorded with its present words and voice',
  (key, { speaker, text, language }) => {
    expect(made[key]).toEqual({ speaker, text, settings: speechSettings(text, language) });
    expect(existsSync(`assets/audio/${key}.mp3`)).toBe(true);
  },
);

it('never records a placeholder or a date, which a recording cannot know', () => {
  needed.forEach(({ text }) => expect(text).not.toMatch(/[{}|0-9]/));
});

it('splits a line into the same beats in every language, with the name only at the start', () => {
  const all: Line[] = Object.values(recipes).flatMap(({ steps, rules }) => [
    ...steps.flatMap((step) => [
      ...Object.values(step.guidance ?? {}).flat(),
      ...(step.kind === 'seat' ? Object.values(step.says) : []),
      ...(step.kind === 'trip' ? step.trips.flatMap(({ says }) => says ?? []) : []),
    ]),
    ...rules.flatMap(({ lines }) => Object.values(lines)),
  ]);
  for (const { hi, mr, en } of all) {
    expect(new Set([hi, mr, en].map((text) => text.split(' | ').length)).size).toBe(1);
    for (const text of [hi, mr, en]) {
      expect(text.lastIndexOf('{name}, ')).toBeLessThanOrEqual(0);
      // More than this does not fit in the strip on a small phone.
      text.split(' | ').forEach((beat) => expect(beat.split(' ').length).toBeLessThanOrEqual(30));
    }
  }
});
