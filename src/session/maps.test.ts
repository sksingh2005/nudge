import { brief } from '@/companion/brief';
import { findRecipe } from '@/recipe';
import { maps, mapLessons } from '@/recipe/maps';
import { compatibleLesson, lessonId } from '@/recipe/lesson';
import { practiceReducer, startPractice } from './practice';
import { canOpen, findMistakes } from './session';

test('maps is available directly and through a voice request', () => {
  expect(findRecipe('maps')).toBe(maps);
  expect(lessonId({ task: 'maps' })).toBe('maps');
  expect(compatibleLesson('share my live location', 'maps')).toBe(true);
  expect(compatibleLesson('नक्शा पर दूरी देखनी है', 'maps')).toBe(true);
  expect(compatibleLesson('लोकेशन पाठवा', 'maps')).toBe(true);
});

test.each(mapLessons)('$id can recover from each wrong choice and finish offline', ({ id }) => {
  let p = startPractice(maps, id, new Date());
  const steps = p.attempt.recipe.steps;
  expect(canOpen(steps.at(-1)!.id, p.session, p.attempt)).toBe(false);
  for (const step of steps) {
    expect(canOpen(step.id, p.session, p.attempt)).toBe(true);
    p = practiceReducer(p, { type: 'arrive', screen: step.id });
    expect(p.caption?.line.en).toBe(step.hint.en);
    expect(brief(p.attempt, p.session, 'en')).toContain('Fictional map');
    if (step.kind !== 'choose') {
      expect(step.kind).toBe('receipt');
      continue;
    }
    const field = step.field;
    const right = p.attempt.wants[field] ?? step.options[0].id;
    const previous = p.session.choices;
    for (const option of step.options.filter(o => o.id !== right)) {
      p = practiceReducer(p, { type: 'choose', field, value: option.id });
      const [mistake] = findMistakes(p.session, p.attempt);
      expect(mistake.field).toBe(field);
      p = practiceReducer(p, { type: 'arrive', screen: 'what-if' });
      expect(p.caption?.line.en).toBe(mistake.whatIf.en);
      p = practiceReducer(p, { type: 'rewind', mistakeId: mistake.mistakeId });
      p = practiceReducer(p, { type: 'arrive', screen: step.id });
    }
    p = practiceReducer(p, { type: 'choose', field, value: right });
    expect(p.session.choices).toEqual({ ...previous, [field]: right });
    expect(findMistakes(p.session, p.attempt)).toEqual([]);
  }
  expect(p.session.screen).toBe({ plain: 'sent', live: 'stopped', route: 'arrived' }[id]);
});
