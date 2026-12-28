import { recipes } from '@/recipe';
import { launchTarget } from './launch';
import { practiceReducer, startPractice } from './practice';
import { canOpen } from './session';

const today = new Date(2026, 11, 29);

it('keeps the first screen available for every variation without a shortcut', () => {
  for (const recipe of Object.values(recipes)) {
    for (const variation of recipe.variations) {
      const practice = startPractice(recipe, variation.id, today);
      expect(launchTarget(practice)).toEqual({ screen: practice.attempt.recipe.steps[0].id });
    }
  }
});

it('opens only reachable steps and keeps the caller warning before balance entry', () => {
  for (const recipe of Object.values(recipes)) {
    for (const variation of recipe.variations) {
      const practice = startPractice(recipe, variation.id, today);
      const first = practice.attempt.recipe.steps[0];
      const choices =
        first.kind === 'pay-home'
          ? [first.target]
          : first.kind === 'choose'
            ? first.options.map((option) => option.id)
            : [];
      for (const choice of choices) {
        const { screen, action } = launchTarget(practice, choice);
        const state = action ? practiceReducer(practice, action) : practice;
        expect(canOpen(screen, state.session, practice.attempt)).toBe(true);
        if (variation.id === 'balance-call')
          expect(practice.attempt.recipe.steps.find((s) => s.id === screen)?.kind).toBe('caller');
      }
    }
  }
});

it('keeps a wrong doctor on the picker for guided correction', () => {
  const practice = startPractice(recipes.doctor, 'plain', today);
  expect(launchTarget(practice, 'neha').screen).toBe('doctor');
  expect(launchTarget(practice, 'neelam').screen).toBe('day');
  expect(launchTarget(practice, 'unknown')).toEqual({ screen: 'doctor' });
});

it('preserves an existing meal when a shortcut points to another restaurant', () => {
  let practice = startPractice(recipes.food, 'plain', today);
  practice = practiceReducer(practice, { type: 'choose', field: 'restaurant', value: 'kitchen' });
  practice = practiceReducer(practice, { type: 'choose', field: 'dish', value: 'veg' });
  expect(launchTarget(practice, 'rice')).toEqual({ screen: 'restaurant' });
});
