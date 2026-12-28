import { MapView } from './steps/map-view';
import { mapLessons } from '@/recipe/maps';
import { BusModes } from './bus-modes';
import { PaymentSummary } from './steps/payment-status';
import { words } from '@/recipe/pay-home';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { LessonArt } from '@/components/lesson-art';
import { TravelArt } from '@/components/travel-art';
import { Art } from '@/components/art';
import { Button } from '@/components/button';
import { useStrings } from '@/i18n/language';
import { fillGoal } from '@/recipe/describe';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { StepScreen } from '@/screens/practice/step-screen';
import { colors, layout, spacing } from '@/theme';

export function Goal() {
  const t = useStrings();
  const { attempt, language, start, checkout, setPaying, support, changeSupport, dispatch } = usePractice();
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
      {id === 'bus' && !checkout.payment ? <BusModes /> : <>
      <View style={styles.heading}>
        <AppText variant={id === 'train' ? 'title' : 'display'} accessibilityRole="header" style={styles.title}>
          {t.todaysTask}
        </AppText>
        {id === 'train' ? <TravelArt rail /> : id === 'shopping' || picture === 'cab' ? <LessonArt picture={picture === 'cab' ? 'cab' : 'shopping'} compact /> : <Art picture={picture} size={layout.pictogram} />}
      </View>
      {id === 'maps' && <View style={styles.support}>
        <MapView l={language} preview mode={attempt.variationId === 'route' ? 'walk' : undefined} />
        {mapLessons.map(item => <Button key={item.id} label={item.label[language]}
          secondary={attempt.variationId !== item.id}
          onPress={() => dispatch({ type: 'startNext', variation: item.id, support })} />)}
      </View>}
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
          <AppText variant="body" accessibilityLiveRegion="polite">
            {support === 3 ? t.tryAlone : support === 2
              ? words('पहले आप कोशिश करें। ज़रूरत पड़े तो मैं मदद करूँगा।', 'आधी तुम्ही करून पाहा. गरज पडली तर मी मदत करेन.', 'You go first. I’ll help if you need me.')[language]
              : words('चलिए, साथ में करते हैं।', 'चला, सोबत करूया.', 'Let’s do this together.')[language]}
          </AppText>
          {support !== 1 && <Button secondary label={words('साथ में करें', 'सोबत करूया', 'Guide me')[language]} onPress={() => changeSupport(1)} />}
          {support !== 3 && <Button secondary label={words('मैं खुद करूँगा', 'मी स्वतः करून पाहीन', 'Let me try on my own')[language]} onPress={() => changeSupport(3)} />}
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
  note: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  fact: {
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
});
