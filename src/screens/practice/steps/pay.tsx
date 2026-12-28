import { Stack } from 'expo-router/stack';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { AccentContext } from '@/components/accent';
import { AppText } from '@/components/app-text';
import { Pointed } from '@/components/highlight';
import { Press } from '@/components/press';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useStrings } from '@/i18n/language';
import { railStrings } from '@/i18n/strings';
import { formatInr } from '@/recipe/describe';
import { insuranceLabel, insurancePrice } from '@/recipe/bus-lessons';
import { payName, words } from '@/recipe/pay-home';
import type { PayStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { ShopRow } from '@/screens/practice/shop-row';
import { StepScreen } from '@/screens/practice/step-screen';
import { totalInr } from '@/session/session';
import { colors, layout, radius, spacing } from '@/theme';

export function PayScreen({ step }: { step: PayStep }) {
  const { attempt, language } = usePractice();
  const reduced = useReducedMotion();
  const { goOn } = usePracticeNav();
  const rail = railStrings[language];
  return (
    <StepScreen id={step.id} title={step.title[language]}>
      <Stack.Screen options={{ animation: reduced ? 'fade' : 'slide_from_bottom' }} />
      <Pointed at="details">
        <AppText variant="lead">{attempt.recipe.appName[language]}</AppText>
        <FareBreakdown />
      </Pointed>
      <View style={styles.sheet}>
        <AppText variant="control">{rail.chooseUpi}</AppText>
        <Pointed at="done">
          <Press label={payName[language]} onPress={() => goOn(step.id)} style={styles.method}>
            <View style={styles.app}>
              <AccentContext value={colors.pay}>
                <ShopRow name={payName[language]} detail={rail.practicePayment} />
              </AccentContext>
            </View>
            <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
              size={layout.icon} tintColor={colors.pay} />
          </Press>
        </Pointed>
        <AppText variant="small">{rail.payNote}</AppText>
      </View>
    </StepScreen>
  );
}

export function FareBreakdown() {
  const t = useStrings();
  const { attempt, session, language } = usePractice();
  const rail = railStrings[language];
  const bus = attempt.recipe.id === 'bus';
  const insurance = bus && session.choices.insurance === 'yes' ? insurancePrice : 0;
  const fee = attempt.recipe.bookingFeeInr ?? 0;
  const total = totalInr(session, attempt);
  return (
    <View style={styles.breakdown}>
      {bus && <View style={styles.line}>
        <AppText>{words('किराया', 'भाडं', 'Base fare')[language]}</AppText>
        <AppText variant="control">{formatInr(total - insurance)}</AppText>
      </View>}
      {insurance > 0 && <View style={styles.line}>
        <AppText>{insuranceLabel[language]}</AppText>
        <AppText variant="control">+ {formatInr(insurance)}</AppText>
      </View>}
      {fee > 0 && <>
        <View style={styles.line}>
          <AppText>{rail.fare}</AppText>
          <AppText variant="control" style={styles.amount}>{formatInr(total - fee)}</AppText>
        </View>
        <View style={styles.line}>
          <AppText>{rail.fee}</AppText>
          <AppText variant="control" style={styles.amount}>{formatInr(fee)}</AppText>
        </View>
      </>}
      <View style={[styles.line, styles.total]}>
        <AppText variant="lead">{t.total}</AppText>
        <AppText variant="title" style={styles.amount}>{formatInr(total)}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1 },
  sheet: {
    marginTop: 'auto',
    padding: spacing.lg,
    gap: spacing.md,
    backgroundColor: colors.page,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
  },
  method: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.md,
    borderRadius: radius.card, backgroundColor: colors.card },
  breakdown: { gap: spacing.sm, paddingTop: spacing.sm },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', columnGap: spacing.md, flexWrap: 'wrap' },
  amount: { fontVariant: ['tabular-nums'] },
  total: { paddingVertical: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
});
