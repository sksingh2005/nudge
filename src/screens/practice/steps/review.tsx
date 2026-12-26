import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Press } from '@/components/press';
import { useStrings } from '@/i18n/language';
import { railStrings } from '@/i18n/strings';
import { isChoice } from '@/recipe/attempt';
import { describe, describeRoute, formatInr } from '@/recipe/describe';
import { selectedRail, waitlistPosition } from '@/recipe/rail';
import type { ReviewStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { Highlight, StepScreen } from '@/screens/practice/step-screen';
import { FareBreakdown, PaymentButton, usePretendPayment } from '@/screens/practice/steps/pay';
import { totalInr } from '@/session/session';
import { colors, layout, radius, spacing } from '@/theme';

export function ReviewScreen({ step }: { step: ReviewStep }) {
  const t = useStrings();
  const { attempt, session, language, paying, caption } = usePractice();
  const { goOn, returnTo } = usePracticeNav();
  const { steps } = attempt.recipe;
  const route = describeRoute(attempt, session.choices, language);
  const total = formatInr(totalInr(session, attempt));
  const separatePayment = steps.some(({ kind }) => kind === 'pay');
  const rail = railStrings[language];
  const booking = selectedRail(attempt, session.choices);
  const waitlist = waitlistPosition(attempt, booking?.travelClass.id);
  const labels = { date: t.date, trip: t.bus, seat: t.seat, rail: t.train, amount: t.total, request: t.total, recipient: t.to, caller: t.from };
  usePretendPayment(step.id);

  return (
    <StepScreen
      id={step.id}
      title={step.title[language]}
      canGoBack={!paying}
      footer={separatePayment
        ? <Button label={rail.toPayment} onPress={() => goOn(step.id)} />
        : <PaymentButton />}>
      <View>
        <View style={styles.route}>
          <AppText variant="title">{route.from} → {route.to}</AppText>
          {route.fromCode && <AppText variant="small">{route.fromCode} → {route.toCode}</AppText>}
        </View>
        {steps.filter(isChoice).map(choice => {
          const label = choice.kind === 'choose' ? choice.label[language] : labels[choice.kind];
          return (
            <View key={choice.id} style={styles.row}>
              <View style={styles.words}>
                <AppText variant="small">{label}</AppText>
                <AppText variant="lead">{describe(choice.field, session.choices[choice.field], attempt, language)}</AppText>
                {choice.kind === 'rail' && booking && <AppText variant="small">
                  {booking.train.number} · {booking.train.departs} – {booking.train.arrives} · {waitlist === undefined
                    ? rail.available.replace('{count}', String(booking.travelClass.seats)) : `WL ${waitlist} · ${rail.waitlisted}`}
                </AppText>}
              </View>
              <Highlight on={!paying && caption?.highlight?.field === choice.field}>
                <Press label={`${label}, ${t.change}`} disabled={paying} onPress={() => returnTo(choice.id)} style={styles.change}>
                  <AppText variant="control" style={styles.changeLabel}>{t.change}</AppText>
                </Press>
              </Highlight>
            </View>
          );
        })}
        {separatePayment ? <FareBreakdown /> : <View style={[styles.row, styles.total]}>
          <AppText variant="lead" style={styles.words}>{t.total}</AppText>
          <AppText variant="title">{total}</AppText>
        </View>}
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  route: { padding: spacing.md, borderRadius: radius.control, borderCurve: 'continuous', backgroundColor: colors.page },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  total: { borderBottomWidth: 0, paddingBottom: 0 },
  words: { flex: 1 },
  change: { minHeight: layout.touch, justifyContent: 'center', paddingHorizontal: spacing.sm, borderRadius: radius.control, borderCurve: 'continuous' },
  changeLabel: { color: colors.action, textDecorationLine: 'underline' },
});
