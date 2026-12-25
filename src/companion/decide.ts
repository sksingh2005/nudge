import type { Attempt } from '@/recipe/attempt';
import type { Rule, Text, Value } from '@/recipe/types';
import { timesMade, type Session, type SessionAction } from '@/session/session';

export type Caption = {
  line: Text;
  field: string;
  chosen: Value;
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
  const { rules, steps } = attempt.recipe;
  const say = (rule: Rule, line: Text): Caption => ({
    line,
    field: rule.field,
    chosen: session.choices[rule.field],
  });

  switch (action.type) {
    case 'explain': {
      const rule = rules.find(
        ({ mistakeId }) =>
          session.explained.includes(mistakeId) && !previous.explained.includes(mistakeId),
      );
      if (!rule) return current;
      const line = timesMade(rule.mistakeId, session) > 1 ? rule.lines.again : rule.lines.first;
      return { ...say(rule, line), highlight: { field: rule.field, value: attempt.wants[rule.field] } };
    }

    case 'choose': {
      const event = session.events.at(-1);
      const rule =
        event?.type === 'selfCorrected' && rules.find(({ mistakeId }) => mistakeId === event.mistakeId);
      return rule ? say(rule, rule.lines.selfCorrected) : null;
    }

    case 'arrive': {
      if (steps.find(({ id }) => id === action.screen)?.kind !== 'ticket') return null;
      // Name something the learner really did, and prefer a mistake they put right.
      const fixed = rules.find(({ mistakeId }) =>
        session.events.some((event) => event.type !== 'chose' && event.mistakeId === mistakeId),
      );
      if (fixed) return say(fixed, fixed.lines.finishFixed);
      return rules[0] ? say(rules[0], rules[0].lines.finishRight) : null;
    }

    case 'rewind':
      return null;
  }
}
