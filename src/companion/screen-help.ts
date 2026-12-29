import { guidanceClip, hintClip, ruleClip, saysClip, type Beat } from '@/audio/spoken';
import type { Language } from '@/i18n/strings';
import type { Attempt } from '@/recipe/attempt';
import { visibleMistakes, type Session } from '@/session/session';
import type { Name } from './address';
import { captionBeats } from './caption-text';
import { wrongLine, type Caption } from './decide';

export type HelpBeat = Beat & { correction?: Caption };

/** Only offer recordings that still describe the screen in front of the learner. */
export function screenHelp(attempt: Attempt, session: Session, language: Language, lastClip?: string, name?: Name): HelpBeat[] {
  const { id, steps } = attempt.recipe;
  const step = steps.find(item => item.id === session.screen);
  if (!step || !['date', 'trip', 'seat', 'rail', 'choose', 'review', 'pay-home', 'scan', 'recipient', 'amount'].includes(step.kind)) return [];
  if (steps.some(item => item.kind === 'request' || item.kind === 'caller')) return [];
  if (step.kind === 'date' && (attempt.busMode === 'task' || attempt.busMode === 'explore')) return [];

  const read = (caption: Caption) => captionBeats(caption, attempt, language, name);
  const cue = (key: 'calendar' | 'right' | 'kept' | 'stuck') =>
    step.guidance?.[key]?.map((line, index) => read({ line, clip: guidanceClip(id, step.id, key, index) })) ?? [];
  if (step.kind === 'date' && session.calendar !== undefined) return cue('calendar')[0] ?? [];

  const field = 'field' in step ? step.field : undefined;
  const selected = field !== undefined && session.events.some(event =>
    event.type === 'chose' && event.field === field && event.value === session.choices[field]);
  const mistake = visibleMistakes(session, attempt).find(rule =>
    step.kind === 'review' || (rule.field === field && selected));
  if (mistake) {
    const requested = step.kind === 'review' ? 'review' : wrongLine(mistake, session, attempt);
    const key = mistake.lines[requested] ? requested : 'first';
    const correction = {
      line: mistake.lines[key] ?? mistake.lines.first, clip: ruleClip(id, mistake.mistakeId, key),
      about: { field: mistake.field, chosen: session.choices[mistake.field] },
      highlight: { field: mistake.field, value: attempt.wants[mistake.field] },
    };
    return read(correction).map(beat => ({ ...beat, correction }));
  }

  if (selected && field) {
    const choices = [...cue('right'), ...cue('kept')];
    if (step.kind === 'choose') {
      const key = String(session.choices[field]);
      const line = step.says?.[key];
      if (line) choices.push(read({ line, clip: saysClip(id, step.id, key) }));
    }
    // The last part usually names the next button. Skip the congratulations.
    const actions = choices.map(beats => beats.find(beat => beat.point === 'done') ?? beats[beats.length - 1]);
    const action = actions.find(beat => beat.clip !== lastClip) ?? actions[0];
    return action ? [action] : [];
  }
  const hint = read({ line: step.hint, clip: hintClip(id, step.id) });
  // Sorting can reverse the bus order mentioned in the longer coaching lines.
  if (step.kind === 'trip') return hint;
  const options = [...cue('stuck'), hint];
  return options.find(beats => !beats.some(beat => beat.clip === lastClip)) ?? hint;
}
