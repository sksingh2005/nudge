import { welcomeClip } from '@/audio/spoken';
import { captionBeats } from '@/companion/caption-text';
import { returnGreeting, welcomes } from '@/companion/welcomes';
import { bus } from '@/recipe/bus';
import { nextLesson, remember } from './memory';
import { practiceReducer, startPractice, type Practice, type PracticeAction } from './practice';
import { findMistakes } from './session';

type Scene = 'search' | 'correction' | 'consequence' | 'change' | 'ticket' | 'return' | 'alone' | 'done';
export type DemoState = { scene: Scene; practice: Practice };
export type DemoAction = 'search' | 'preview' | 'back' | 'saturday' | 'sunday' | 'return' | 'alone' | 'restart';

const arrive = (screen: string): PracticeAction => ({ type: 'arrive', screen });
const run = (p: Practice, ...actions: PracticeAction[]) => actions.reduce(practiceReducer, p);

export function startDemo(today: Date): DemoState {
  return { scene: 'search', practice: run(startPractice(bus, 'bus-date', today, 1), arrive('date')) };
}

// Keep the trip and seat fixed so the learner can compare the two tickets.
function ticket(p: Practice): DemoState {
  const review = run(p, arrive('bus'), { type: 'choose', field: 'bus', value: 'neela' },
    arrive('seat'), { type: 'choose', field: 'seat', value: 4 }, arrive('review'));
  if (findMistakes(review.session, review.attempt).length) {
    return { scene: 'consequence', practice: run(review, arrive('what-if')) };
  }
  return { scene: p.solo ? 'done' : 'ticket', practice: run(review, arrive('ticket')) };
}

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  const { scene, practice: p } = state;
  if (action === 'restart') return startDemo(p.attempt.today);
  if (scene === 'search' && action === 'search') {
    return { scene: 'correction', practice: run(p, { type: 'explain' }) };
  }
  if (scene === 'correction' && action === 'preview') return ticket(p);
  if (scene === 'consequence' && action === 'back') {
    const [rule] = findMistakes(p.session, p.attempt);
    return { scene: p.solo ? 'alone' : 'change',
      practice: run(p, { type: 'rewind', mistakeId: rule.mistakeId }, arrive('date')) };
  }
  if (['correction', 'change', 'alone'].includes(scene) && (action === 'saturday' || action === 'sunday')) {
    const value = Number(p.attempt.wants.date) + (action === 'sunday' ? 1 : 0);
    return ticket(run(p, { type: 'choose', field: 'date', value }));
  }
  if (scene === 'ticket' && action === 'return') return { scene: 'return', practice: p };
  if (scene === 'return' && action === 'alone') {
    const variation = nextLesson(bus, remember(undefined, p));
    return { scene: 'alone', practice: run(startPractice(bus, variation, p.attempt.today, 3), arrive('date')) };
  }
  return state;
}

export function demoLine({ scene, practice }: DemoState, language: 'hi' | 'en') {
  const { attempt, caption } = practice;
  if (scene === 'alone' || scene === 'done') return null;
  if (scene === 'return') {
    const visit = remember(undefined, practice).recent[0];
    const id = returnGreeting(bus.id, visit);
    return { text: welcomes[id][language], clip: welcomeClip(id) };
  }
  const cue = scene === 'change' ? run(practice, { type: 'explain' }).caption : caption;
  return cue ? captionBeats(cue, attempt, language)[0] : null;
}
