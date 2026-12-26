import { useFocusEffect } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { useCallback } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { useStrings } from '@/i18n/language';
import { railStrings } from '@/i18n/strings';
import { actedWait } from '@/motion';
import { formatInr } from '@/recipe/describe';
import type { PayStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { StepScreen } from '@/screens/practice/step-screen';
import { findMistakes, totalInr } from '@/session/session';
import { colors, layout, radius, spacing } from '@/theme';

export function usePretendPayment(stepId: string) {
  const { session, attempt, paying, setPaying } = usePractice();
  const { goOn, open } = usePracticeNav();

  useFocusEffect(useCallback(() => {
    if (!paying || session.screen !== stepId) return;
    const timer = setTimeout(() => {
      setPaying(false);
      if (findMistakes(session, attempt).length > 0) open('what-if');
      else goOn(stepId);
    }, actedWait.payment);
    return () => {
      clearTimeout(timer);
      setPaying(false);
    };
    // The attempt is frozen while the payment is running.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paying, session.screen, stepId]));
}

export function PaymentButton() {
  const t = useStrings();
  const { attempt, session, paying, setPaying } = usePractice();
  const total = formatInr(totalInr(session, attempt));
  return paying ? (
    <View style={styles.paying} role="status" aria-label={t.paying}>
      <ActivityIndicator color={colors.action} />
      <AppText variant="control">{t.paying}</AppText>
    </View>
  ) : <Button label={t.pay.replace('{total}', total)} onPress={() => setPaying(true)} />;
}

export function PayScreen({ step }: { step: PayStep }) {
  const { paying, language } = usePractice();
  const rail = railStrings[language];
  usePretendPayment(step.id);
  return (
    <StepScreen id={step.id} title={step.title[language]} canGoBack={!paying} footer={<PaymentButton />}>
      <Stack.Screen options={{ gestureEnabled: !paying }} />
      <View style={styles.card}><FareBreakdown /></View>
      <View style={styles.card}>
        <AppText variant="small">{rail.practicePayment}</AppText>
        <AppText variant="lead">{rail.simulatedWallet}</AppText>
        <AppText variant="small">{rail.payNote}</AppText>
      </View>
    </StepScreen>
  );
}

export function FareBreakdown() {
  const t = useStrings();
  const { attempt, session, language } = usePractice();
  const rail = railStrings[language];
  const fee = attempt.recipe.bookingFeeInr ?? 0;
  const total = totalInr(session, attempt);
  return (
    <View style={styles.breakdown}>
      <View style={styles.line}>
        <AppText>{rail.fare}</AppText>
        <AppText variant="control" style={styles.amount}>{formatInr(total - fee)}</AppText>
      </View>
      <View style={styles.line}>
        <AppText>{rail.fee}</AppText>
        <AppText variant="control" style={styles.amount}>{formatInr(fee)}</AppText>
      </View>
      <View style={[styles.line, styles.total]}>
        <AppText variant="lead">{t.total}</AppText>
        <AppText variant="title" style={styles.amount}>{formatInr(total)}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  paying: { minHeight: layout.touch, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  card: { padding: spacing.lg, gap: spacing.sm, borderRadius: radius.card, borderCurve: 'continuous', backgroundColor: colors.card },
  breakdown: { gap: spacing.sm, paddingTop: spacing.sm },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', columnGap: spacing.md, flexWrap: 'wrap' },
  amount: { fontVariant: ['tabular-nums'] },
  total: { paddingTop: spacing.sm, borderTopWidth: 1, borderColor: colors.actionSoft },
});
