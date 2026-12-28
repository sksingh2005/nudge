import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Press } from '@/components/press';
import { useStrings } from '@/i18n/language';
import { railStrings } from '@/i18n/strings';
import { isChoice } from '@/recipe/attempt';
import { words } from '@/recipe/pay-home';
import { shop } from '@/recipe/shopping';
import { totalInr } from '@/session/session';
import { describe, describeRoute, formatInr } from '@/recipe/describe';
import { selectedRail, waitlistPosition } from '@/recipe/rail';
import type { ReviewStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { Highlight, StepScreen } from '@/screens/practice/step-screen';
import { FareBreakdown } from '@/screens/practice/steps/pay';
import { colors, layout, radius, spacing } from '@/theme';

export function ReviewScreen({ step }: { step: ReviewStep }) {
  const t = useStrings();
  const { attempt, session, language, caption } = usePractice();
  const { goOn, returnTo } = usePracticeNav();
  const { steps } = attempt.recipe;
  const travel = attempt.recipe.id === 'bus' || attempt.recipe.id === 'train';
  const bus = steps.find(s => s.kind === 'trip')?.trips.find(s => s.id === session.choices.bus);
  const cash = attempt.recipe.id === 'gas' && session.choices.method === 'cod';
  const route = describeRoute(attempt, session.choices, language);
  const rail = railStrings[language];
  const booking = selectedRail(attempt, session.choices);
  const waitlist = waitlistPosition(attempt, booking?.travelClass.id);
  const labels = { date: t.date, trip: t.bus, seat: t.seat, rail: t.train, amount: t.total, request: t.total, recipient: t.to, caller: t.from };

  return (
    <StepScreen
      id={step.id}
      title={step.title[language]}
      footer={<Button label={travel ? rail.toPayment + ' · ' + formatInr(totalInr(session, attempt)) :
        cash ? shop.place[language] : rail.toPayment} onPress={() => goOn(step.id)} />}>
      <View>
        <View style={[styles.route, travel && styles.trip]}>
          <AppText variant={travel ? "lead" : "title"}>{attempt.recipe.purchase ? attempt.recipe.appName[language] : route.from + ' → ' + route.to}</AppText>
          {route.fromCode && <AppText variant="small">{route.fromCode} → {route.toCode}</AppText>}
        </View>
        {steps.filter(isChoice).map(choice => {
          const label = choice.kind === 'choose' ? choice.label[language] : labels[choice.kind];
          return (
            <View key={choice.id} style={[styles.row, travel && { paddingVertical: spacing.xs }]}>
              <View style={styles.words}>
                <AppText variant="small">{label}</AppText>
                <AppText variant={travel ? "control" : "lead"}>{describe(choice.field, session.choices[choice.field], attempt, language)}</AppText>
                {choice.kind === 'trip' && bus && <AppText variant="small">{bus.departs} → {bus.arrives} · {bus.detail[language]}</AppText>}
                {choice.kind === 'seat' && <AppText variant="small">{words('एक यात्री', 'एक प्रवासी', 'One passenger')[language]}</AppText>}
                {choice.kind === 'date' && attempt.busMode === 'task' && caption?.highlight?.field === choice.field &&
                  <AppText variant="control" accessibilityLiveRegion="polite" style={{ color: colors.action }}>
                    {words('इस काम के लिए तारीख है', 'या सरावासाठी तारीख आहे', 'Your task is for')[language]} {describe(choice.field, attempt.wants[choice.field], attempt, language)}
                  </AppText>}
                {choice.kind === 'rail' && booking && <AppText variant="small">
                  {booking.train.number} · {booking.train.departs} – {booking.train.arrives} · {waitlist === undefined
                    ? rail.available.replace('{count}', String(booking.travelClass.seats)) : `WL ${waitlist} · ${rail.waitlisted}`}
                </AppText>}
              </View>
              <Highlight on={caption?.highlight?.field === choice.field}>
                <Press label={`${label}, ${t.change}`} onPress={() => returnTo(choice.id)} style={styles.change}>
                  <AppText variant="control" style={styles.changeLabel}>{t.change}</AppText>
                </Press>
              </Highlight>
            </View>
          );
        })}
        <FareBreakdown />
        {cash && <AppText variant="control">{shop.cashDue[language].replace('{total}', formatInr(totalInr(session, attempt)))}</AppText>}
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  trip: { backgroundColor: colors.card, padding: 0, paddingBottom: spacing.sm, borderBottomWidth: 1, borderColor: colors.actionSoft },
  route: { padding: spacing.md, borderRadius: radius.control, borderCurve: 'continuous', backgroundColor: colors.page },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  words: { flex: 1 },
  change: { minHeight: layout.touch, justifyContent: 'center', paddingHorizontal: spacing.sm, borderRadius: radius.control, borderCurve: 'continuous' },
  changeLabel: { color: colors.action, textDecorationLine: 'underline' },
});
