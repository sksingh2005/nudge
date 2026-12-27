import { PaymentSummary } from './steps/payment-status';
import { words } from '@/recipe/pay-home';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Art } from '@/components/art';
import { Button } from '@/components/button';
import { useStrings } from '@/i18n/language';
import { fillGoal } from '@/recipe/describe';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { StepScreen } from '@/screens/practice/step-screen';
import { colors, layout, spacing } from '@/theme';

export function Goal() {
  const t = useStrings();
  const { attempt, language, start, checkout, setPaying } = usePractice();
  const { open } = usePracticeNav();
  const { goal, steps, appName, picture, id } = attempt.recipe;
  const router = useRouter();
  const firstStep = `/practice/${id}/${steps[0].id}` as const;

  // Without this, the first slide on the web waits a third of a second for its screen to load.
  useEffect(() => {
    if (process.env.EXPO_OS === 'web') router.prefetch(firstStep);
  }, [router, firstStep]);

  function begin() {
    if (!checkout.loaded) return;
    if (checkout.payment) {
      setPaying(true);
      open('pin');
      return;
    }
    start();
    open(steps[0].id);
  }

  return (
    <StepScreen
      id="goal"
      title={appName[language]}
      canGoBack={false}
      footer={<Button testID="practice-start" disabled={!checkout.loaded} label={checkout.payment ? words('पेमेंट देखें', 'पेमेंट पाहा', 'View payment')[language] : t.start} onPress={begin} />}>
      {checkout.payment && <PaymentSummary history payment={checkout.payment} />}
      <View style={styles.heading}>
        <AppText variant="display" accessibilityRole="header" style={styles.title}>
          {t.todaysTask}
        </AppText>
        <Art picture={picture} size={layout.pictogram} />
      </View>
      <View style={styles.note}>
        {goal.facts.map(({ label, value }) => (
          <View key={label.en} style={styles.fact}>
            <AppText variant="small">{label[language]}</AppText>
            <AppText variant="lead">{fillGoal(value, attempt, language)}</AppText>
          </View>
        ))}
      </View>
      {!checkout.payment && checkout.latest && <PaymentSummary history payment={checkout.latest} />}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { flex: 1 },
  note: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  fact: {
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
});
