import { isChoice, isPossible, type Attempt } from '@/recipe/attempt';
import { payee } from '@/recipe/describe';
import { startPractice } from './practice';
import type { Recipe } from '@/recipe/types';
import { canOpen, findMistakes, totalInr, type Session } from './session';

export const outcomes = ['settled', 'pending', 'failed', 'debited', 'matching'] as const;
export type Outcome = typeof outcomes[number];
export type Phase = Outcome | 'processing' | 'reversed';
export type Payment = {
  reference: string;
  created: number;
  amount: number;
  recipient: string;
  bank: string;
  outcome: Outcome;
  phase: Phase;
};

export function startPayment(attempt: Attempt, session: Session, bank: string, outcome: Outcome, created: number): Payment {
  return {
    reference: 'DEMO-' + created.toString(36).toUpperCase(),
    created, bank, outcome, phase: 'processing',
    amount: totalInr(session, attempt),
    recipient: payee(attempt, session.choices, 'en'),
  };
}

export function advancePayment(payment: Payment, expected: Phase): Payment {
  if (payment.phase !== expected) return payment;
  switch (expected) {
    case 'processing': return { ...payment, phase: payment.outcome };
    case 'pending':
    case 'matching': return { ...payment, phase: 'settled' };
    case 'debited': return { ...payment, phase: 'reversed' };
    default: return payment;
  }
}

export function canRetry(phase: Phase) {
  return phase === 'failed' || phase === 'reversed';
}

export function matches(payment: Payment, attempt: Attempt, session: Session) {
  return payment.amount === totalInr(session, attempt) &&
    payment.recipient === payee(attempt, session.choices, 'en');
}

export type RecordData = {
  payment: Payment;
  variation: string;
  today: number;
  choices: Session['choices'];
  shoppingBag?: Session['shoppingBag'];
  finished?: boolean;
};

export function showViewPayment(record?: Pick<RecordData, 'finished' | 'payment'>) {
  return !!record && !record.finished && record.payment.phase !== 'settled';
}

export function restorePayment(base: Recipe, raw: string) {
  try {
    const data: RecordData = JSON.parse(raw);
    const p = data.payment;
    if (!outcomes.includes(p.outcome) || !validPhase(p)
      || !['4821', '7306'].includes(p.bank) || !Number.isFinite(data.today)) return;
    const practice = startPractice(base, data.variation, new Date(data.today));
    const { recipe } = practice.attempt;
    if (Object.keys(data.choices).length !== recipe.steps.filter(isChoice).length) return;
    if (!recipe.steps.filter(isChoice).every(step => isPossible(step, data.choices[step.field]))) return;
    const restored = { ...practice.session, choices: data.choices, shoppingBag: data.shoppingBag };
    if (!canOpen('pin', restored, practice.attempt) || findMistakes(restored, practice.attempt).length ||
      !matches(p, practice.attempt, restored)) return;
    return { data, practice: { ...practice, session: restored } };
  } catch {
    return undefined;
  }
}

function validPhase(payment: Payment) {
  const { phase, outcome, created, reference } = payment;
  if (!Number.isSafeInteger(created) || reference !== 'DEMO-' + created.toString(36).toUpperCase()) return false;
  if (phase === 'processing' || phase === outcome) return true;
  if (phase === 'reversed') return outcome === 'debited';
  return phase === 'settled' && (outcome === 'pending' || outcome === 'matching');
}
