import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState, type Dispatch } from 'react';
import { advancePayment, canRetry, matches, restorePayment, type RecordData, startPayment, type Outcome, type Payment } from '@/session/payment';
import type { Practice, PracticeAction } from '@/session/practice';

// Keep only the last practice transaction for this lesson. Never persist keypad input or audio.
export function usePayment({ attempt, session }: Practice, dispatch: Dispatch<PracticeAction>) {
  const base = attempt.base;
  const key = 'practice-payment-v1-' + base.id;
  const [bank, setBank] = useState('4821');
  const [outcome, setOutcome] = useState<Outcome>('settled');
  const [completed, setCompleted] = useState<Payment>();
  const [loaded, setLoaded] = useState(false);
  const [record, setRecord] = useState<RecordData>();
  const current = useRef<RecordData | undefined>(undefined);
  const [saved, setSaved] = useState(true);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(key).then(raw => {
      if (!active || !raw) return;
      const result = restorePayment(base, raw);
      if (!result) return;
      const { data, practice } = result;
      if (!data.finished) {
        dispatch({ type: 'restorePayment', practice });
        setBank(data.payment.bank);
      }
      current.current = data;
      setRecord(data);
    }).catch(() => {}).finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, [base, dispatch, key]);

  const write = useCallback((data: RecordData) => {
    current.current = data;
    setRecord(data);
    AsyncStorage.setItem(key, JSON.stringify(data)).then(() => setSaved(true), () => setSaved(false));
  }, [key]);

  const check = useCallback((payment: Payment) => {
    const data = current.current;
    if (!data || data.finished || data.payment !== payment) return;
    write({ ...data, payment: advancePayment(payment, payment.phase) });
  }, [write]);

  return {
    bank, setBank, outcome, setOutcome, loaded, saved, completed,
    reset: () => { setCompleted(undefined); setBank('4821'); setOutcome('settled'); },
    latest: record?.payment,
    payment: record?.finished ? undefined : record?.payment,
    begin() {
      if (!loaded || completed || (current.current && !current.current.finished)) return;
      write({
        payment: startPayment(attempt, session, bank, outcome, Date.now()),
        today: attempt.today.getTime(), variation: attempt.variationId,
        choices: session.choices, shoppingBag: session.shoppingBag,
      });
    },
    check,
    finish(payment: Payment) {
      const data = current.current;
      if (!data || data.finished || data.payment !== payment ||
        (!canRetry(payment.phase) && (payment.phase !== 'settled' || !matches(payment, attempt, session)))) return false;
      if (payment.phase === 'settled') setCompleted(payment);
      write({ ...data, finished: true });
      setOutcome('settled');
      return true;
    },
  };
}
