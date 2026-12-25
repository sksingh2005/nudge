import { goalClip, ruleClip } from '@/audio/spoken';
import type { Attempt } from '@/recipe/attempt';
import type { LineId, Rule, Text, Value } from '@/recipe/types';
import { timesMade, type Session, type SessionAction } from '@/session/session';

export type Caption = {
  line: Text;
  /** The recording of this line. */
  clip: string;
  /** The choice that the line is about. The goal line is about none. */
  about?: { field: string; chosen: Value };
  /** The one control that the line points to. */
  highlight?: { field: string; value: Value };
};

/**
 * Decides what the companion says after each action. null is silence. It is a
 * pure function, so voice and support levels can be added without touching a screen.
 */
export function decide(
  previous: Session,
  session: Session,
  action: SessionAction,
  attempt: Attempt,
  current: Caption | null,
): Caption | null {
  if (session === previous) return current;
  const { id: recipeId, goal, rules, steps } = attempt.recipe;
  const say = (rule: Rule, line: LineId): Caption => ({
    line: rule.lines[line],
    clip: ruleClip(recipeId, rule.mistakeId, line),
    about: { field: rule.field, chosen: session.choices[rule.field] },
  });

  switch (action.type) {
    case 'explain': {
      const rule = rules.find(
        ({ mistakeId }) =>
          session.explained.includes(mistakeId) && !previous.explained.includes(mistakeId),
      );
      if (!rule) return current;
      const line = timesMade(rule.mistakeId, session) > 1 ? 'again' : 'first';
      return { ...say(rule, line), highlight: { field: rule.field, value: attempt.wants[rule.field] } };
    }

    case 'choose': {
      const event = session.events.at(-1);
      const rule =
        event?.type === 'selfCorrected' && rules.find(({ mistakeId }) => mistakeId === event.mistakeId);
      return rule ? say(rule, 'selfCorrected') : null;
    }

    case 'arrive': {
      // The learner has just tapped Start.
      if (previous.screen === 'goal' && action.screen === steps[0].id) {
        return { line: goal.line, clip: goalClip(recipeId) };
      }
      if (steps.find(({ id }) => id === action.screen)?.kind !== 'ticket') return null;
      // Name something the learner really did, and prefer a mistake they put right.
      const fixed = rules.find(({ mistakeId }) =>
        session.events.some((event) => event.type !== 'chose' && event.mistakeId === mistakeId),
      );
      if (fixed) return say(fixed, 'finishFixed');
      return rules[0] ? say(rules[0], 'finishRight') : null;
    }

    case 'rewind':
      return null;
  }
}
