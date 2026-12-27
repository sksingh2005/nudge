import { usePayment } from './use-payment';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useReducer,
  useState,
  type Dispatch,
  type PropsWithChildren,
} from 'react';

import { useLanguage } from '@/i18n/language';
import type { Language } from '@/i18n/strings';
import { homeTour } from '@/recipe/pay-home';
import type { Recipe } from '@/recipe/types';
import { noticeDelay } from '@/motion';
import { slide, slideArrived } from '@/screens/practice/slide';
import { useQuestion } from '@/screens/practice/use-question';
import { hintWait, practiceReducer, startPractice, type Practice, type PracticeAction } from '@/session/practice';
import { bookingResult, findMistakes, foodOrderResult, needsHint, shoppingOrderResult, shouldSpeakUp, unexplainedMistake } from '@/session/session';

type PracticeValue = Practice &
  ReturnType<typeof useQuestion> & {
    language: Language;
    dispatch: Dispatch<PracticeAction>;
    /** True while the pretend payment runs. Nothing else can be tapped then. */
    checkout: ReturnType<typeof usePayment>;
    paying: boolean;
    inPayApp: boolean;
    setPaying: (paying: boolean) => void;
  };

/** Every UPI lesson opens on the same page. The full tour of it is for the first lesson each time the app is opened. */
let homeToured = false;

const PracticeContext = createContext<PracticeValue | null>(null);

export function PracticeProvider({ recipe, children }: PropsWithChildren<{ recipe: Recipe }>) {
  const [practice, dispatch] = useReducer(practiceReducer, null, () => ({
    ...startPractice(recipe, recipe.variations[0].id, new Date()),
    counts: (homeToured ? { [homeTour]: 1 } : {}) as Record<string, number>,
  }));
  const { session, attempt, counts } = practice;
  useEffect(() => {
    if (counts[homeTour]) homeToured = true;
  }, [counts]);
  const language = useLanguage() ?? 'hi';
  const [paying, setPaying] = useState(false);
  const checkout = usePayment(practice, dispatch);
  const current = attempt.recipe.steps.find(step => step.id === session.screen);
  const inPayApp = recipe.picture === 'upi' || current?.kind === 'confirm' || current?.kind === 'pin';
  const asking = useQuestion(practice, language, paying);
  const { phase, active, lastActivity } = asking;
  const quiet = active && !asking.dictating && (phase === 'idle' || phase === 'listening' || phase === 'rest');
  const speakUp = quiet && phase !== 'listening' && shouldSpeakUp(session, attempt);
  const canNudge =
    quiet && !paying && !asking.stopped && current?.kind !== 'pin' && practice.nudges < 2 && needsHint(session, attempt);
  const wait = hintWait(practice);

  useEffect(() => {
    if (!canNudge) return;
    const timer = setInterval(() => {
      if (Date.now() - lastActivity.current >= wait) {
        dispatch({ type: 'nudge', stage: practice.nudges === 0 ? 1 : 2 });
      }
    }, 250);
    return () => clearInterval(timer);
  }, [canNudge, practice.nudges, lastActivity, wait]);

  // A new choice starts the wait again, so the learner always gets the full second.
  useEffect(() => {
    if (!speakUp) return;
    const timer = setTimeout(() => dispatch({ type: 'explain' }), noticeDelay);
    return () => clearTimeout(timer);
  }, [speakUp, session.choices]);

  return (
    <PracticeContext value={{ ...practice, ...asking, checkout, language, dispatch, inPayApp, paying, setPaying }}>
      {children}
    </PracticeContext>
  );
}

export function usePractice() {
  const practice = use(PracticeContext);
  if (!practice) throw new Error('usePractice needs a PracticeProvider');
  return practice;
}

/** Reports the screen on view, however the learner reached it, including a back gesture. */
export function useArrive(screen: string) {
  const { dispatch, attempt, checkout, setPaying } = usePractice();
  const router = useRouter();
  const { id, steps } = attempt.recipe;
  const end = steps[steps.length - 1].id;
  const pending = !!checkout.payment;
  const complete = !!checkout.completed;
  useFocusEffect(
    useCallback(() => {
      if (pending && screen !== 'pin' && screen !== 'goal') {
        setPaying(true);
        router.replace(`/practice/${id}/pin`);
        return;
      }
      if (complete && screen !== end && screen !== 'pin') {
        router.replace(`/practice/${id}/${end}`);
        return;
      }
      if (complete && screen === end) setPaying(false);
      dispatch({ type: 'arrive', screen });
      slideArrived();
    }, [dispatch, screen, complete, pending, end, id, router, setPaying]),
  );
}

/** Moves between the screens of this practice app. */
export function usePracticeNav() {
  const router = useRouter();
  const { attempt, session, dispatch, checkout } = usePractice();
  const { id, steps } = attempt.recipe;
  const base = `/practice/${id}` as const;

  return {
    /** Opens a screen. A second quick tap on the same button does nothing. */
    open: (screen: string) => slide('forward', () => router.navigate(`${base}/${screen}`)),
    /** Continue. It stays here while there is a mistake to explain. */
    goOn: (from: string) => {
      if (session.screen !== from) return;
      if (unexplainedMistake(session, attempt)) return dispatch({ type: 'explain' });
      if (attempt.recipe.picture === 'cab' && (from === 'method' || from === 'car') && findMistakes(session, attempt).length) {
        slide('forward', () => router.navigate(`${base}/what-if`));
        return;
      }
      const order = bookingResult(session, attempt) ?? foodOrderResult(session, attempt) ?? shoppingOrderResult(session, attempt);
      if (order) {
        slide('forward', () => {
          if (order === 'receipt') dispatch({ type: 'placeOrder' });
          if (from === 'pin') router.replace(`${base}/${order}`);
          else router.navigate(`${base}/${order}`);
        });
        return;
      }
      const next = steps[steps.findIndex((step) => step.id === from) + 1];
      slide(next.kind === 'pin' || next.kind === 'pay' ? 'sheet' : 'forward', () => {
        if (id === 'shopping' && from === 'colour') dispatch({ type: 'addShoppingItem' });
        if (from === 'pin') router.replace(`${base}/${next.id}`);
        else router.navigate(`${base}/${next.id}`);
      });
    },
    back: () =>
      slide('back', () => (router.canGoBack() ? router.back() : router.replace(base))),
    /** Returns to an earlier step and keeps every choice. */
    returnTo: (stepId: string) => slide('back', () => router.dismissTo(`${base}/${stepId}`)),
    rewindTo: (stepId: string, mistakeId: string) => {
      dispatch({ type: 'rewind', mistakeId });
      slide('rewind', () => router.dismissTo(`${base}/${stepId}`));
    },
    onceMore: () => {
      checkout.reset();
      dispatch({ type: 'startNext' });
      slide('back', () => router.dismissTo(base));
    },
  };
}
