import { useFocusEffect, useRouter } from 'expo-router';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useReducer,
  type Dispatch,
  type PropsWithChildren,
} from 'react';

import { useLanguage } from '@/i18n/language';
import type { Recipe } from '@/recipe/types';
import { noticeDelay } from '@/motion';
import { slide, slideArrived } from '@/screens/practice/slide';
import { practiceReducer, startPractice, type Practice, type PracticeAction } from '@/session/practice';
import { shouldSpeakUp, unexplainedMistake } from '@/session/session';

const PracticeContext = createContext<(Practice & { dispatch: Dispatch<PracticeAction> }) | null>(null);

export function PracticeProvider({ recipe, children }: PropsWithChildren<{ recipe: Recipe }>) {
  const [practice, dispatch] = useReducer(practiceReducer, null, () =>
    startPractice(recipe, recipe.variations[0].id, new Date()),
  );
  const { session, attempt } = practice;
  const speakUp = shouldSpeakUp(session, attempt);

  // A new choice starts the wait again, so the learner always gets the full second.
  useEffect(() => {
    if (!speakUp) return;
    const timer = setTimeout(() => dispatch({ type: 'explain' }), noticeDelay);
    return () => clearTimeout(timer);
  }, [speakUp, session.choices]);

  return <PracticeContext value={{ ...practice, dispatch }}>{children}</PracticeContext>;
}

export function usePractice() {
  const practice = use(PracticeContext);
  if (!practice) throw new Error('usePractice needs a PracticeProvider');
  return { ...practice, language: useLanguage() ?? 'hi' };
}

/** Reports the screen on view, however the learner reached it, including a back gesture. */
export function useArrive(screen: string) {
  const { dispatch } = usePractice();
  useFocusEffect(
    useCallback(() => {
      dispatch({ type: 'arrive', screen });
      slideArrived();
    }, [dispatch, screen]),
  );
}

/** Moves between the screens of this practice app. */
export function usePracticeNav() {
  const router = useRouter();
  const { attempt, session, dispatch } = usePractice();
  const { id, steps } = attempt.recipe;
  const base = `/practice/${id}` as const;

  return {
    /** Opens a screen. A second quick tap on the same button does nothing. */
    open: (screen: string) => slide('forward', () => router.navigate(`${base}/${screen}`)),
    /** Continue. It stays here while there is a mistake to explain. */
    goOn: (from: string) => {
      if (session.screen !== from) return;
      if (unexplainedMistake(session, attempt)) return dispatch({ type: 'explain' });
      const next = steps[steps.findIndex((step) => step.id === from) + 1];
      slide('forward', () => router.navigate(`${base}/${next.id}`));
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
      dispatch({ type: 'startNext' });
      slide('back', () => router.dismissTo(base));
    },
  };
}
