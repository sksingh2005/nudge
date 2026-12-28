import { MapsHome } from './maps-home';
import { BusModes } from './bus-modes';
import { PaymentSummary } from './steps/payment-status';
import { words } from '@/recipe/pay-home';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAccent } from '@/components/accent';
import { Press } from '@/components/press';
import { AppText } from '@/components/app-text';
import { LessonArt } from '@/components/lesson-art';
import { TravelArt } from '@/components/travel-art';
import { Art } from '@/components/art';
import { Button } from '@/components/button';
import { useStrings } from '@/i18n/language';
import { fillGoal } from '@/recipe/describe';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { StepScreen } from '@/screens/practice/step-screen';
import { colors, layout, radius, spacing } from '@/theme';

export function Goal() {
  const t = useStrings();
  const accent = useAccent();
  const modes = [
    words('साथ में', 'सोबत', 'Guide me'),
    words('ज़रूरत पर मदद', 'गरजेनुसार मदत', 'Hints'),
    words('खुद करूँ', 'स्वतः', 'On my own'),
  ];
  const { attempt, language, start, checkout, setPaying, support, changeSupport } = usePractice();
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

  if (id === 'maps') return <MapsHome />;

  return (
    <StepScreen
      id="goal"
      title={appName[language]}
      canGoBack={false}
      footer={<Button testID="practice-start" disabled={!checkout.loaded} label={checkout.payment ? words('पेमेंट देखें', 'पेमेंट पाहा', 'View payment')[language] : t.start} onPress={begin} />}>
      {checkout.payment && <PaymentSummary history payment={checkout.payment} />}
      {id === 'bus' && !checkout.payment ? <BusModes /> : <>
      <View style={styles.heading}>
        <AppText variant={id === 'train' ? 'title' : 'display'} accessibilityRole="header" style={styles.title}>
          {t.todaysTask}
        </AppText>
        {id === 'train' ? <TravelArt rail /> : id === 'shopping' || picture === 'cab' ? <LessonArt picture={picture === 'cab' ? 'cab' : 'shopping'} compact /> : <Art picture={picture} size={layout.pictogram} />}
      </View>
      <View style={styles.note}>
        {goal.facts.map(({ label, value }) => (
          <View key={label.en} style={styles.fact}>
            {id !== 'shopping' && <AppText variant="small">{label[language]}</AppText>}
            <AppText variant="lead">{fillGoal(value, attempt, language)}</AppText>
          </View>
        ))}
      </View>
      {!checkout.payment && (
        <View style={styles.support}>
          <View style={styles.modes}>
            {([1, 2, 3] as const).map(level => {
              const label = modes[level - 1][language];
              const active = support === level;
              return <Press key={level} testID={'support-' + level} label={label} selected={active}
                style={[styles.mode, active && { backgroundColor: accent }]} onPress={() => changeSupport(level)}>
                <AppText variant="small" style={{ color: active ? colors.onAction : colors.ink }}>{label}</AppText>
              </Press>;
            })}
          </View>
          {support === 2 && <AppText variant="small" accessibilityLiveRegion="polite">
            {words('पहले आप कोशिश करें। ज़रूरत पर मदद मिलेगी।', 'आधी तुम्ही करून पाहा. गरज पडल्यास मदत मिळेल.', 'Try it first. Ask for help or pause for a hint.')[language]}
          </AppText>}
        </View>
      )}
      </>}
      {!checkout.payment && checkout.latest && <PaymentSummary history payment={checkout.latest} />}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  support: { gap: spacing.sm, paddingVertical: spacing.md },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { flex: 1 },
  modes: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: colors.page, padding: spacing.xs, borderRadius: radius.tile },
  mode: { minHeight: layout.touch, flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.sm, borderRadius: radius.card },
  note: { borderWidth: 1, borderRadius: radius.tile, borderColor: colors.actionSoft, backgroundColor: colors.card, paddingHorizontal: spacing.lg },
  fact: {
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
});
