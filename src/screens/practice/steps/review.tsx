import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Press } from '@/components/press';
import { useStrings } from '@/i18n/language';
import { actedWait } from '@/motion';
import { isChoice } from '@/recipe/attempt';
import { describe, formatInr } from '@/recipe/describe';
import type { ChoiceStep, ReviewStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { Highlight, StepScreen } from '@/screens/practice/step-screen';
import { findMistakes, totalInr } from '@/session/session';
import { colors, layout, radius, spacing } from '@/theme';

export function ReviewScreen({ step }: { step: ReviewStep }) {
  const t = useStrings();
  const { attempt, session, language, paying, setPaying, caption } = usePractice();
  const { goOn, open, returnTo } = usePracticeNav();
  const { route, steps } = attempt.recipe;
  const total = formatInr(totalInr(session, attempt));
  const labels: Record<ChoiceStep['kind'], string> = { date: t.date, trip: t.bus, seat: t.seat };

  function finish() {
    setPaying(false);
    // A wrong booking never reaches a success message.
    if (findMistakes(session, attempt).length > 0) open('what-if');
    else goOn(step.id);
  }

  useEffect(() => {
    if (!paying) return;
    const timer = setTimeout(finish, actedWait.payment);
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
          <View style={styles.paying} role="status" aria-label={t.paying}>
            <ActivityIndicator color={colors.action} />
            <AppText variant="control">{t.paying}</AppText>
          </View>
        ) : (
          <Button label={t.pay.replace('{total}', total)} onPress={() => setPaying(true)} />
        )
      }>
      <View style={styles.card}>
        <AppText variant="title">
          {route.from[language]} → {route.to[language]}
        </AppText>
        {steps.filter(isChoice).map((choice) => (
          <View key={choice.id} style={styles.row}>
            <View style={styles.words}>
              <AppText variant="small">{labels[choice.kind]}</AppText>
              <AppText variant="lead">
                {describe(choice.field, session.choices[choice.field], attempt, language)}
              </AppText>
            </View>
            <Highlight on={!paying && caption?.highlight?.field === choice.field}>
            <Press
              label={`${labels[choice.kind]}, ${t.change}`}
              disabled={paying}
              onPress={() => returnTo(choice.id)}
              style={styles.change}>
              <AppText variant="control" style={styles.changeLabel}>
                {t.change}
              </AppText>
            </Press>
            </Highlight>
          </View>
        ))}
        <View style={[styles.row, styles.total]}>
          <AppText variant="lead" style={styles.words}>
            {t.total}
          </AppText>
          <AppText variant="title">{total}</AppText>
        </View>
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderColor: colors.actionSoft,
  },
  total: { borderBottomWidth: 0, paddingBottom: 0 },
  words: { flex: 1 },
  change: {
    minHeight: layout.touch,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.control,
  },
  changeLabel: { color: colors.action, textDecorationLine: 'underline' },
  paying: {
    minHeight: layout.touch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
});
