import type { Attempt } from '@/recipe/attempt';
import type { RailStep, Value } from '@/recipe/types';

export function railChoice(step: RailStep, value: Value | undefined) {
  for (const train of step.trains) {
    const travelClass = train.classes.find(option => option.id === value);
    if (travelClass) return { train, travelClass };
  }
}

export function selectedRail(attempt: Attempt, choices: Record<string, Value>) {
  const step = attempt.recipe.steps.find(item => item.kind === 'rail');
  return step && railChoice(step, choices[step.field]);
}

export function waitlistPosition(attempt: Attempt, value: Value | undefined) {
  const waitlist = attempt.railWaitlist;
  if (waitlist && waitlist.choice === value) return waitlist.position;
}
