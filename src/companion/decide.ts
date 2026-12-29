import { goalClip, guidanceClip, hintClip, ruleClip, saysClip } from '@/audio/spoken';
import { addDays, seatPlace, type Attempt } from '@/recipe/attempt';
import type { Cue, Line, LineId, Rule, Says, Value } from '@/recipe/types';
import { findMistakes, needsHint, shouldSpeakUp, timesMade, type Session, type SessionAction } from '@/session/session';

export type Caption = {
  line: Line;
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
  remindDate: boolean,
): Caption | null {
  const { id: recipeId, goal, rules, steps } = attempt.recipe;
  const step = steps.find(({ id }) => id === session.screen);
  const busTask = attempt.busMode === 'task';
  // The guided date clips name Saturday. Other journeys have their own date in the pinned goal.
  if (step?.kind === 'date' && (busTask || attempt.busMode === 'explore')) return null;
  function guidance(cue: Cue) {
    const lines = step?.guidance?.[cue];
    if (!step || !lines) return null;
    const rotation = step.id + '/' + cue;
    const seen = counts[rotation] ?? 0;
    // The full tour is for the first visit. After that a short line is enough.
    const index = cue === 'welcome' ? Math.min(seen, lines.length - 1) : seen % lines.length;
    const clipCue = attempt.variationId === 'bus-seat' && step.id === 'seat' && cue === 'welcome' ? 'no-windows' : cue;
    return { line: lines[index], clip: guidanceClip(recipeId, step.id, clipCue, index), rotation };
  }
  if (action.type === 'nudge') {
    if (!step || !needsHint(session, attempt)) return current;
    if (step.kind === 'trip') {
      if (action.stage > 1) return current;
      // Fare and duration sorting can move both buses. Use the position-independent clip.
      return { line: step.hint, clip: hintClip(recipeId, step.id) };
    }
    const line = guidance(action.stage === 1 ? 'stuck' : 'show');
    if (!line) return current;
    const value = 'field' in step ? attempt.wants[step.field] : undefined;
    const ring = 'field' in step && value !== undefined && { field: step.field, value };
    return { ...line, highlight: action.stage === 2 && ring ? ring : current?.highlight };
  }
  if (action.type === 'unavailable') return guidance('unavailable') ?? current;
  if (action.type === 'editRecipient') {
    return step?.kind === 'recipient' ? { line: step.says.edit, clip: saysClip(recipeId, step.id, 'edit') } : current;
  }
  if (action.type === 'say') {
    const line = step && 'says' in step && (step.says as Says | undefined)?.[action.about];
    return line ? { line, clip: saysClip(recipeId, step.id, action.about) } : current;
  }
  if (session === previous) return current;
  const say = (rule: Rule, line: LineId): Caption => {
    const id = rule.lines[line] ? line : 'first';
    return {
      line: rule.lines[id] ?? rule.lines.first,
      clip: ruleClip(recipeId, rule.mistakeId, id),
      about: { field: rule.field, chosen: session.choices[rule.field] },
    };
  };

  switch (action.type) {
    case 'placeOrder':
    case 'addShoppingItem':
      return current;

    case 'removeMeal':
    case 'removeShoppingItem':
      return null;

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
      return { ...say(rule, wrongLine(rule, session, attempt)), highlight: { field: rule.field, value: attempt.wants[rule.field] } };
    }

    case 'choose': {
      // The menu changes in place. Speak about the actual cart, including a restored quantity.
      if ((recipeId === 'food' || recipeId === 'food-upi') && step?.kind === 'choose' && step.id === 'dish' && step.says) {
        if (session.choices.dish !== 'veg') return null;
        const count = session.choices.quantity;
        const key = count === '1' ? 'one' : count === '2' ? 'two' : 'extra';
        return { line: step.says[key], clip: saysClip(recipeId, step.id, key) };
      }
      if (previous.choices[action.field] === action.value &&
        previous.events.some(event => event.type === 'chose' && event.field === action.field) &&
        !findMistakes(session, attempt).some(rule => rule.field === action.field)) return null;
      const event = session.events.at(-1);
      const rule =
        event?.type === 'selfCorrected' && rules.find(({ mistakeId }) => mistakeId === event.mistakeId);
      if (rule) {
        const noticed = session.events.filter(
          item => item.type === 'selfCorrected' && item.mistakeId === rule.mistakeId,
        );
        if (noticed.length % 2 || !step?.guidance?.right) return say(rule, 'selfCorrected');
      }
      if (step?.kind === 'trip') {
        const line = step.trips.find(({ id }) => id === action.value)?.says;
        return line ? { line, clip: saysClip(recipeId, step.id, String(action.value)) } : null;
      }
      if (step?.kind === 'seat') {
        if (attempt.variationId === 'bus-seat') return guidance('kept');
        const place = seatPlace(Number(action.value));
        return { line: step.says[place], clip: saysClip(recipeId, step.id, place) };
      }
      if (step?.kind === 'choose' && action.field === step.field && step.says?.[String(action.value)]) {
        const key = String(action.value);
        return { line: step.says[key], clip: saysClip(recipeId, step.id, key) };
      }
      return step && 'field' in step && action.field === step.field &&
        !findMistakes(session, attempt).some(rule => rule.field === action.field)
        ? guidance('right') : null;
    }

    case 'arrive': {
      if (remindDate) return guidance('dateReminder');
      if (recipeId === 'bus' && step?.id === 'city') return guidance('welcome');
      // Start is also the station tour for a recipe that begins with a picker.
      if (recipeId !== 'maps' && previous.screen === 'goal' && step?.kind === 'choose' && step === steps[0]) {
        return { line: goal.line, clip: goalClip(recipeId) };
      }
      if (shouldSpeakUp(session, attempt)) return null;
      const [wrong] = findMistakes(session, attempt);
      if (wrong && action.screen === 'what-if') return say(wrong, 'consequence');
      if (recipeId === 'shopping' && step?.id === 'colour' && session.choices.product === 'silk') return guidance('unavailable');
      if (recipeId === 'shopping' && step?.id === 'quantity') {
        if (!session.shoppingBag) return null;
        if (!counts['quantity/welcome']) return guidance('welcome');
      }
      const isLastLook = step?.kind === 'review' || (step?.kind === 'confirm' && attempt.recipe.picture === 'upi') ||
        (recipeId === 'shopping' && step?.id === 'method') || (step?.kind === 'pin' && (!step.guidance || step.balance));
      if (wrong && isLastLook) {
        if (busTask) {
          const check = guidance('welcome');
          return check && { ...check, highlight: { field: wrong.field, value: attempt.wants[wrong.field] } };
        }
        return { ...say(wrong, 'review'), highlight: { field: wrong.field, value: attempt.wants[wrong.field] } };
      }
      if ((recipeId === 'food' || recipeId === 'food-upi') && step?.kind === 'choose' && !counts[step.id + '/welcome']) return guidance('welcome');
      if (step?.guidance) {
        const visited = ['welcome', 'right', 'today', 'kept'].some(cue => counts[`${step.id}/${cue}`]);
        if (visited && 'field' in step && session.choices[step.field] !== undefined &&
          !findMistakes(session, attempt).some(rule => rule.field === step.field)) return null;
        if ('field' in step && session.choices[step.field] !== undefined &&
            session.choices[step.field] === attempt.wants[step.field]) return guidance('right');
        if ('field' in step && session.choices[step.field] === 0 &&
            !counts[step.id + '/today'] && !session.events.length) return guidance('today');
        if ('field' in step && !(step.field in attempt.wants) && step.field in session.choices) return guidance('kept');
        return guidance('welcome');
      }
      if (step?.kind === 'pay' || (step?.kind === 'review' && steps.some(item => item.kind === 'pay'))) {
        return { line: step.hint, clip: hintClip(recipeId, step.id) };
      }
      // The learner has just tapped Start.
      if (previous.screen === 'goal' && action.screen === steps[0].id) {
        return { line: goal.line, clip: goalClip(recipeId) };
      }
      if (step?.kind !== 'ticket' && step?.kind !== 'receipt') return null;
      // Name something the learner really did, and prefer a mistake they put right.
      const fixed = rules.find(({ mistakeId, lines }) =>
        lines.finishFixed &&
        session.events.some((event) => event.type !== 'chose' && event.mistakeId === mistakeId),
      );
      if (fixed) return say(fixed, 'finishFixed');
      const finished = rules.find(rule => rule.lines.finishRight);
      return finished ? say(finished, 'finishRight') : null;
    }

    case 'rewind':
      return null;
  }
}

/** Names what is wrong with this very choice, so that the learner learns more than "not that one". */
export function wrongLine({ field, mistakeId }: Rule, session: Session, { recipe, today, wants }: Attempt): LineId {
  const [chosen, wanted] = [session.choices[field], wants[field]];
  if (recipe.steps.some((step) => step.kind === 'date' && step.field === field)) {
    if (chosen === 0) return 'today';
    if (addDays(today, Number(chosen)).getDay() === addDays(today, Number(wanted)).getDay()) return 'later';
  }
  if (recipe.steps.some((step) => step.kind === 'amount' && step.field === field)) {
    return Number(chosen) > Number(wanted) ? 'more' : 'less';
  }
  const count = timesMade(mistakeId, session);
  return count > 0 && count % 2 === 0 ? 'again' : 'first';
}
