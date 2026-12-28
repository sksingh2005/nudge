import { launchTarget } from '@/session/launch';
import { Launch, launchLabel } from './launch';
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
import { Button } from '@/components/button';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { StepScreen } from '@/screens/practice/step-screen';
import { colors, layout, radius, spacing } from '@/theme';

export function Goal() {
  const practice = usePractice();
  const { attempt, language, start, dispatch, checkout, setPaying, support } = practice;
  const { open } = usePracticeNav();
  const { steps, appName, id } = attempt.recipe;
  const router = useRouter();
  const firstStep = `/practice/${id}/${steps[0].id}` as const;

  // Without this, the first slide on the web waits a third of a second for its screen to load.
  useEffect(() => {
    if (process.env.EXPO_OS === 'web') router.prefetch(firstStep);
  }, [router, firstStep]);

  function begin(selection?: string) {
    if (!checkout.loaded) return;
    if (checkout.payment) {
      setPaying(true);
      open('pin');
      return;
    }
    start();
    const { screen, action } = launchTarget(practice, selection);
    if (action) dispatch(action);
    open(screen);
  }

  if (id === 'maps') return <MapsHome />;

  return (
    <StepScreen
      id="goal"
      title={appName[language]}
      canGoBack={false}
      footer={
        <Button
          testID="practice-start"
          disabled={!checkout.loaded}
          label={
            checkout.payment
              ? words('पेमेंट देखें', 'पेमेंट पाहा', 'View payment')[language]
              : launchLabel(attempt.recipe)[language]
          }
          onPress={() => begin()}
        />
      }
    >
      {checkout.payment && <PaymentSummary history payment={checkout.payment} />}
      {!checkout.payment && <Launch begin={begin} />}
      {id === 'bus' && !checkout.payment ? (
        <BusModes />
      ) : (
        <>
          {!checkout.payment && (
            <View style={styles.support}>
              <SupportOptions />
              {support === 2 && (
                <AppText variant="small" accessibilityLiveRegion="polite">
                  {
                    words(
                      'पहले आप कोशिश करें। ज़रूरत पर मदद मिलेगी।',
                      'आधी तुम्ही करून पाहा. गरज पडल्यास मदत मिळेल.',
                      'Try it first. Ask for help or pause for a hint.',
                    )[language]
                  }
                </AppText>
              )}
            </View>
          )}
        </>
      )}
      {!checkout.payment && checkout.latest && <PaymentSummary history payment={checkout.latest} />}
    </StepScreen>
  );
}

function SupportOptions() {
  const { support, changeSupport, language } = usePractice();
  const accent = useAccent();
  const modes = [
    words('साथ में', 'सोबत', 'Guide me'),
    words('ज़रूरत पर मदद', 'गरजेनुसार मदत', 'Hints'),
    words('खुद करूँ', 'स्वतः', 'On my own'),
  ];
  return (
    <View style={styles.modes}>
      {([1, 2, 3] as const).map((level) => {
        const label = modes[level - 1][language];
        const active = support === level;
        return (
          <Press
            key={level}
            testID={'support-' + level}
            label={label}
            selected={active}
            style={[styles.mode, active && { backgroundColor: accent }]}
            onPress={() => changeSupport(level)}
          >
            <AppText variant="small" style={{ color: active ? colors.onAction : colors.ink }}>
              {label}
            </AppText>
          </Press>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  support: { gap: spacing.sm, paddingVertical: spacing.md },
  modes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: colors.page,
    padding: spacing.xs,
    borderRadius: radius.tile,
  },
  mode: {
    minHeight: layout.touch,
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.card,
  },
});
