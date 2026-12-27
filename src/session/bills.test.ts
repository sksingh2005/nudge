import { brief } from '@/companion/brief';
import { payee } from '@/recipe/describe';
import { findRecipe } from '@/recipe';
import { readContext } from '@/server/read-context';
import { practiceReducer, startPractice } from '@/session/practice';
import { canOpen, findMistakes, totalInr } from '@/session/session';

it.each([
  { id: 'recharge', priceField: 'plan', wrong: 'week', wrongTotal: 99, total: 249, detail: 'My number' },
  { id: 'electricity', priceField: 'period', wrong: 'nov', wrongTotal: 580, total: 640, detail: 'Consumer 81' },
])('checks, corrects and reviews $id before payment', ({ id, priceField, wrong, wrongTotal, total, detail }) => {
  const recipe = findRecipe(id)!;
  let practice = startPractice(recipe, 'plain', new Date(2026, 11, 27));
  expect(canOpen('confirm', practice.session, practice.attempt)).toBe(false);

  for (const step of recipe.steps) {
    expect(canOpen(step.id, practice.session, practice.attempt)).toBe(true);
    practice = practiceReducer(practice, { type: 'arrive', screen: step.id });
    expect(practice.caption).toBeTruthy();
    if (step.kind !== 'choose') continue;

    if (step.field === priceField) {
      practice = practiceReducer(practice, { type: 'choose', field: priceField, value: wrong });
      practice = practiceReducer(practice, { type: 'explain' });
      expect(practice.caption?.clip).toContain(`check-${priceField}/first`);
      expect(totalInr(practice.session, practice.attempt)).toBe(wrongTotal);
    }
    practice = practiceReducer(practice, { type: 'choose', field: step.field, value: practice.attempt.wants[step.field] });
  }

  const { session, attempt } = practice;
  expect(session.screen).toBe('receipt');
  expect(findMistakes(session, attempt)).toEqual([]);
  expect(totalInr(session, attempt)).toBe(total);
  expect(payee(attempt, session.choices, 'en')).toBe(id === 'recharge' ? 'Udaan Mobile' : 'Kiran Power');
  const request = JSON.stringify({
    recipeId: id, variationId: 'plain', choices: session.choices, screen: 'confirm', language: 'en', today: '2026-12-27',
  });
  expect(readContext(request)).not.toBeNull();
  expect(brief(attempt, { ...session, screen: 'confirm' }, 'en')).toContain(detail);
});
