import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Pointed } from '@/components/highlight';
import { useStrings } from '@/i18n/language';
import { actedWait } from '@/motion';
import { formatInr, payee } from '@/recipe/describe';
import type { PinStep } from '@/recipe/types';
import { PRACTICE_PIN } from '@/recipe/upi';
import { Keypad } from '@/screens/practice/keypad';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { StepScreen } from '@/screens/practice/step-screen';
import { findMistakes, totalInr } from '@/session/session';
import { colors, radius, spacing } from '@/theme';

/**
 * The digits live in this screen's memory and nowhere else. They are never
 * dispatched, stored, logged or sent, in case someone types their real PIN.
 */
export function PinScreen({ step }: { step: PinStep }) {
  const t = useStrings();
  const { attempt, session, language, paying, setPaying, dispatch, activity } = usePractice();
  const { goOn, open } = usePracticeNav();
  const [pin, setPin] = useState('');
  // The practice PIN and the warning must be above the keypad, even on a very short phone.
  const short = useWindowDimensions().height < 700;
  const { steps } = attempt.recipe;
  const request = steps.find((each) => each.kind === 'request');

  const progress = step.balance ? t.looking : t.paying;

  function finish() {
    setPin('');
    if (pin !== PRACTICE_PIN) return dispatch({ type: 'say', about: 'wrongPin' });
    setPaying(true);
  }

  useEffect(() => {
    if (!paying) return;
    const timer = setTimeout(() => {
      setPaying(false);
      // A wrong payment never reaches a success message.
      if (findMistakes(session, attempt).length > 0) open('what-if');
      else goOn(step.id);
    }, actedWait.payment);
    return () => clearTimeout(timer);
    // Nothing can change while the payment is on screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paying]);

  return (
    <StepScreen
      id={step.id}
      title={step.title[language]}
      canGoBack={!paying}
      footer={
        paying ? (
          <View style={styles.paying} role="status" aria-label={progress}>
            <ActivityIndicator size="large" color={colors.pay} />
            <AppText variant="control">{progress}</AppText>
          </View>
        ) : (
          <Keypad
            tight={short}
            canFinish={pin.length === PRACTICE_PIN.length}
            onDigit={(digit) => {
              activity();
              setPin((now) => (now.length < PRACTICE_PIN.length ? now + digit : now));
            }}
            onErase={() => {
              activity();
              setPin((now) => now.slice(0, -1));
            }}
            onDone={finish}
          />
        )
      }>
      <View style={[styles.body, short && styles.bodyShort]}>
        <View style={[styles.card, short && styles.cardShort]}>
          {step.balance ? (
            <AppText variant="control" style={styles.centred}>
              {session.choices.caller === 'accept' ? t.callerLive : t.balanceOnly}
            </AppText>
          ) : (
            <>
              <View style={styles.row}>
                <AppText variant="control" style={styles.words}>
                  {request?.from[language] ?? payee(attempt, session.choices, language)}
                </AppText>
                <AppText variant="title" style={styles.total}>
                  {formatInr(totalInr(session, attempt))}
                </AppText>
              </View>
              <AppText variant="small">{t.willLeave}</AppText>
            </>
          )}
        </View>
        <View style={short ? styles.beside : styles.body}>
          <View style={styles.dots} role="img" aria-label={`${t.digits}: ${pin.length}`}>
            {Array.from(PRACTICE_PIN, (_, index) => (
              <View key={index} style={[styles.dot, short && styles.dotShort, index < pin.length && styles.full]} />
            ))}
          </View>
          <Pointed at="note" style={styles.note}>
            <AppText style={styles.centred}>
              {t.practicePin}: <AppText variant="lead">{PRACTICE_PIN}</AppText>
            </AppText>
          </Pointed>
        </View>
        <AppText variant="small" style={[styles.centred, !short && styles.warning]}>
          {t.neverReal}
        </AppText>
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  body: { gap: spacing.md },
  bodyShort: { gap: 0, marginTop: -spacing.sm },
  cardShort: { paddingVertical: 0, paddingHorizontal: spacing.md },
  beside: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: spacing.lg,
  },
  dotShort: { width: 16, height: 16 },
  warning: { marginTop: -spacing.md },
  card: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  words: { flex: 1 },
  total: { fontVariant: ['tabular-nums'] },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.md },
  dot: { width: 20, height: 20, borderWidth: 2, borderColor: colors.line, borderRadius: radius.full },
  full: { borderColor: colors.ink, backgroundColor: colors.ink },
  note: { alignSelf: 'center', paddingHorizontal: spacing.md },
  centred: { textAlign: 'center' },
  paying: { minHeight: 232, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
});
