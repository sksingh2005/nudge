import { existsSync, readFileSync } from 'node:fs';

import { allRecordings, speechSettings } from '@/audio/spoken';
import { recipes } from '@/recipe';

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
  needed.forEach(({ text }) => expect(text).not.toMatch(/[{}0-9]/));
});
