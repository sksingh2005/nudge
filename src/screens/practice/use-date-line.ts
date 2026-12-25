import { describe } from '@/recipe/describe';
import { usePractice } from '@/screens/practice/provider';

/** The chosen date, repeated under later titles as real booking apps do. */
export function useDateLine() {
  const { attempt, session, language } = usePractice();
  const step = attempt.recipe.steps.find(({ kind }) => kind === 'date');
  if (step?.kind !== 'date' || !(step.field in session.choices)) return undefined;
  return describe(step.field, session.choices[step.field], attempt, language);
}
