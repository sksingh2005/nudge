import { MapsScreen } from './maps-screen';
import { FoodScreen } from './food';
import { RecipientScreen } from '@/screens/practice/steps/recipient';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import type { Step } from '@/recipe/types';
import { usePractice } from '@/screens/practice/provider';
import { ChooseScreen } from '@/screens/practice/steps/choose';
import { DateScreen } from '@/screens/practice/steps/date';
import { PayScreen } from '@/screens/practice/steps/pay';
import { RailScreen } from '@/screens/practice/steps/rail';
import { AmountScreen } from '@/screens/practice/steps/amount';
import { ConfirmScreen } from '@/screens/practice/steps/confirm';
import { PayHomeScreen } from '@/screens/practice/steps/pay-home';
import { PinScreen } from '@/screens/practice/steps/pin';
import { ReceiptScreen } from '@/screens/practice/steps/receipt';
import { RequestScreen } from '@/screens/practice/steps/request';
import { ScanScreen } from '@/screens/practice/steps/scan';
import { ReviewScreen } from '@/screens/practice/steps/review';
import { SeatScreen } from '@/screens/practice/steps/seat';
import { ShoppingChooseScreen } from '@/screens/practice/steps/shopping';
import { TicketScreen } from '@/screens/practice/steps/ticket';
import { TripScreen } from '@/screens/practice/steps/trip';
import { WhatIf } from '@/screens/practice/what-if';
import { canOpen } from '@/session/session';

/** Every screen after the goal shares this route, so on the web only the first one has to load. */
export function StepRoute() {
  const { step } = useLocalSearchParams<{ step: string }>();
  return step === 'what-if' ? <WhatIf /> : <RecipeStep stepId={step} />;
}

function RecipeStep({ stepId }: { stepId: string }) {
  const { attempt, session, checkout } = usePractice();
  // Checked once. Starting over clears the choices while this screen is still sliding away.
  const [allowed] = useState(() => canOpen(stepId, session, attempt));
  const step = attempt.recipe.steps.find(({ id }) => id === stepId);
  const needsPayment = (step?.kind === 'ticket' || step?.kind === 'receipt') &&
    attempt.recipe.steps.some(s => s.kind === 'pin' && !s.balance && s.id === 'pin') && session.choices.method !== 'cod';
  const [authorised] = useState(() => !needsPayment || !!checkout.completed);
  if (!step || !allowed || !authorised) return <Redirect href={`/practice/${attempt.recipe.id}`} />;
  return <StepView step={step} />;
}

/** A new kind of step needs one case here. */
function StepView({ step }: { step: Step }) {
  const { attempt } = usePractice();
  if (attempt.recipe.picture === 'food' && (step.kind === 'choose' || step.kind === 'review')) return <FoodScreen step={step} />;
  switch (step.kind) {
    case 'choose':
      if (attempt.recipe.id === 'maps') return <MapsScreen key={step.id} step={step} />;
      return attempt.recipe.picture === 'shopping' ? <ShoppingChooseScreen step={step} /> : <ChooseScreen step={step} />;
    case 'date':
      return <DateScreen step={step} />;
    case 'trip':
      return <TripScreen step={step} />;
    case 'rail':
      return <RailScreen step={step} />;
    case 'seat':
      return <SeatScreen step={step} />;
    case 'review':
      return <ReviewScreen step={step} />;
    case 'pay':
      return <PayScreen step={step} />;
    case 'ticket':
      return <TicketScreen step={step} />;
    case 'pay-home':
      return <PayHomeScreen step={step} />;
    case 'scan':
      return <ScanScreen step={step} />;
    case 'amount':
      return <AmountScreen step={step} />;
    case 'confirm':
      return <ConfirmScreen step={step} />;
    case 'pin':
      return <PinScreen step={step} />;
    case 'recipient':
      return <RecipientScreen step={step} />;
    case 'caller':
    case 'request':
      return <RequestScreen step={step} />;
    case 'receipt':
      return <ReceiptScreen step={step} />;
  }
}
