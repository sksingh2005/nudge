import { goalClip, guidanceClip, ruleClip } from '@/audio/spoken';
import type { Attempt } from '@/recipe/attempt';
import type { LineId, Rule, Step, Text, Value } from '@/recipe/types';
import { shouldSpeakUp, timesMade, type Session, type SessionAction } from '@/session/session';

export type Caption = {
  line: Text;
  rotation?: string;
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
  action: SessionAction | { type: 'nudge'; stage: 1 | 2 },
  attempt: Attempt,
  current: Caption | null,
  counts: Record<string, number>,
): Caption | null {
  const { id: recipeId, goal, rules, steps } = attempt.recipe;
  const step = steps.find(({ id }) => id === session.screen);
  function guidance(cue: keyof NonNullable<Step['guidance']>) {
    const lines = step?.guidance?.[cue];
    if (!step || !lines) return null;
    const rotation = step.id + '/' + cue;
    const index = (counts[rotation] ?? 0) % lines.length;
    return { line: lines[index], clip: guidanceClip(recipeId, step.id, cue, index), rotation };
  }
  if (action.type === 'nudge') {
    if (!step || !('field' in step)) return current;
    const { field } = step;
    const value = attempt.wants[field];
    if (value === undefined || value === session.choices[field]) return current;
    const line = guidance(action.stage === 1 ? 'stuck' : 'show');
    if (!line) return current;
    return { ...line, highlight: action.stage === 2 ? { field, value } : current?.highlight };
  }
  if (session === previous) return current;
  const say = (rule: Rule, line: LineId): Caption => ({
    line: rule.lines[line],
    clip: ruleClip(recipeId, rule.mistakeId, line),
    about: { field: rule.field, chosen: session.choices[rule.field] },
  });

  switch (action.type) {
    case 'calendar': {
      if (action.month === undefined) return null;
      if (previous.calendar !== undefined || !step || counts[step.id + '/calendar']) return null;
      return guidance('calendar');
    }

    case 'explain': {
      const rule = rules.find(
        ({ mistakeId }) =>
          session.explained.includes(mistakeId) && !previous.explained.includes(mistakeId),
      );
      if (!rule) return current;
      const line = timesMade(rule.mistakeId, session) % 2 === 0 ? 'again' : 'first';
      return { ...say(rule, line), highlight: { field: rule.field, value: attempt.wants[rule.field] } };
    }

    case 'choose': {
      const event = session.events.at(-1);
      const rule =
        event?.type === 'selfCorrected' && rules.find(({ mistakeId }) => mistakeId === event.mistakeId);
      if (rule) {
        const noticed = session.events.filter(
          item => item.type === 'selfCorrected' && item.mistakeId === rule.mistakeId,
        );
        if (noticed.length % 2 || !step?.guidance?.right) return say(rule, 'selfCorrected');
      }
      return step && 'field' in step && action.field === step.field &&
        (attempt.wants[action.field] === undefined || action.value === attempt.wants[action.field])
        ? guidance('right') : null;
    }

    case 'arrive': {
      if (shouldSpeakUp(session, attempt)) return null;
      if (step?.guidance) {
        if ('field' in step && session.choices[step.field] !== undefined &&
            session.choices[step.field] === attempt.wants[step.field]) return guidance('right');
        if ('field' in step && session.choices[step.field] === 0 &&
            !counts[step.id + '/today'] && !session.events.length) return guidance('today');
        return guidance('welcome');
      }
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
