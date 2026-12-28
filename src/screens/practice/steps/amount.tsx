import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Press } from '@/components/press';
import { words } from '@/recipe/pay-home';
import { AppText } from '@/components/app-text';
import { Pointed } from '@/components/highlight';
import { useStrings } from '@/i18n/language';
import { formatInr, payee } from '@/recipe/describe';
import type { AmountStep } from '@/recipe/types';
import { Keypad } from '@/screens/practice/keypad';
import { intervene } from '@/session/memory';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { ShopRow } from '@/screens/practice/shop-row';
import { StepScreen } from '@/screens/practice/step-screen';
import { colors, layout, radius, spacing } from '@/theme';

const LONGEST = 5;

/** Typing is never interrupted. The amount is looked at when the learner taps the tick. */
export function AmountScreen({ step }: { step: AmountStep }) {
  const t = useStrings();
  const practice = usePractice();
  const { attempt, session, caption, language, dispatch, activity } = practice;
  const { goOn, open } = usePracticeNav();
  const { steps } = attempt.recipe;
  const short = useWindowDimensions().height < 700;
  const saved = session.choices[step.field];
  const [typed, setTyped] = useState(saved === undefined ? '' : String(saved));

  function finish() {
    const amount = Number(typed);
    // The same amount again: the companion explains it once, and then lets the learner go on.
    if (amount === saved) return goOn(step.id);
    dispatch({ type: 'choose', field: step.field, value: amount });
    if (intervene(practice) && amount !== attempt.wants[step.field]) return dispatch({ type: 'explain' });
    open(steps[steps.indexOf(step) + 1].id);
  }

  return (
    <StepScreen
      id={step.id}
      title={step.title[language]}
      footer={
        <Keypad
          tight={short}
          canFinish={Number(typed) > 0}
          highlightErase={
            caption?.highlight?.field === step.field && Number(typed) === saved && saved !== attempt.wants[step.field]
          }
          onDigit={(digit) => {
            activity();
            setTyped((now) => (now.length < LONGEST ? String(Number(now + digit)) : now));
          }}
          onErase={() => {
            activity();
            setTyped((now) => now.slice(0, -1));
          }}
          onDone={finish}
        />
      }>
      <Pointed at="details" style={short ? [styles.card, styles.compact] : styles.open}>
        <Pointed at="name">
          <ShopRow
            centred={!short}
            name={payee(attempt, session.choices, language)}
            detail={session.choices.recipient ? t.bankName : t.verified}
          />
        </Pointed>
        <Pointed at="amount">
          <AppText
            variant="display"
            aria-live="polite"
            accessibilityLabel={`${t.amount} ${typed || 0}`}
            style={[styles.amount, !typed && styles.empty]}>
            {formatInr(Number(typed))}
          </AppText>
        </Pointed>
        <View style={styles.shortcuts}>
          {[50, 100, 500, 0].map(add => {
            const label = add ? '+' + formatInr(add) : words('मिटाएँ', 'पुसा', 'Clear')[language];
            return <Press key={add} label={label} testID={'amount-add-' + add}
              disabled={add ? Number(typed) + add >= 10 ** LONGEST : !typed}
              onPress={() => { activity(); setTyped(now => add ? String(Number(now) + add) : ''); }}
              style={styles.shortcut}>
              <AppText variant="small" style={{ color: colors.pay }}>{label}</AppText>
            </Press>;
          })}
        </View>
      </Pointed>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  shortcuts: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  shortcut: { flexGrow: 1, minHeight: layout.touch, paddingHorizontal: spacing.sm, alignItems: 'center', justifyContent: 'center', borderRadius: radius.tile, backgroundColor: colors.paySoft },
  open: { gap: spacing.xs },
  compact: { gap: spacing.xs, paddingVertical: spacing.xs },
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
  },
  amount: { textAlign: 'center', fontVariant: ['tabular-nums'] },
  empty: { color: colors.muted },
});
