import { DeliveryTracker } from './delivery-tracker';
import { FoodSummary } from './food';
import { Redirect, useFocusEffect, useRouter } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { BackHandler, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { PressLink } from '@/components/press-link';
import { words } from '@/recipe/pay-home';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Pointed } from '@/components/highlight';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { homeRoute } from '@/home-route';
import { useStrings } from '@/i18n/language';
import { motion } from '@/motion';
import { shop } from '@/recipe/shopping';
import type { ReceiptStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { ReceiptCard } from '@/screens/practice/receipt-card';
import { StepScreen } from '@/screens/practice/step-screen';
import { ShopOrderSummary } from '@/screens/practice/steps/shopping';
import { findMistakes } from '@/session/session';
import { payTheme, colors, layout, radius, spacing } from '@/theme';

/** The end of a right payment, or of a request that was declined. */
export function ReceiptScreen({ step }: { step: ReceiptStep }) {
  const t = useStrings();
  const { height, fontScale } = useWindowDimensions();
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const { onceMore } = usePracticeNav();
  const { attempt, session, language, checkout } = usePractice();
  // Starting over must not empty the receipt as it slides away.
  const [ended] = useState({ session, attempt });
  const shopping = ended.attempt.recipe.picture === 'shopping';
  const food = ended.attempt.recipe.picture === 'food';
  const inlineActions = (shopping || food || ended.attempt.recipe.picture === 'upi') && fontScale >= 1.5;
  const exit = ended.attempt.recipe.picture === 'upi' ? '/upi' : homeRoute;

  // The payment is over, so Android's back button leaves instead of returning to the PIN.
  useFocusEffect(
    useCallback(() => {
      const back = BackHandler.addEventListener('hardwareBackPress', () => {
        router.dismissTo(exit);
        return true;
      });
      return () => back.remove();
    }, [exit, router]),
  );

  if (findMistakes(ended.session, ended.attempt).length > 0) {
    return <Redirect href={`/practice/${attempt.recipe.id}/what-if`} />;
  }

  const history = words('मीना के लेनदेन', 'मीनाचे व्यवहार', 'Payments with Meena')[language];
  const actions = (
    <View style={styles.actions}>
      <Button testID="practice-again" label={shopping ? shop.again[language] : t.onceMore} onPress={onceMore} />
      <Button testID="practice-exit" secondary label={t.enough} onPress={() => router.dismissTo(exit)} />
    </View>
  );
  return (
    <StepScreen
      id={step.id}
      title={step.title[language]}
      canGoBack={false}
      footer={inlineActions ? undefined : actions}>
      <Stack.Screen options={{ gestureEnabled: false }} />
      {step.balanceInr === undefined && (
        <Pointed at="tick" corner={radius.full} style={styles.tick}>
          <Animated.View
            style={[
              {
                animationName: { from: { opacity: 0, transform: [{ scale: reducedMotion ? 1 : 0.9 }] } },
                animationDuration: motion.bar,
                animationTimingFunction: motion.easeOut,
              },
            ]}>
            <SymbolView
              name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
              size={height < 700 ? spacing.xxl : layout.mic}
              tintColor={ended.attempt.recipe.picture === 'upi' ? payTheme.success : colors.action}
            />
          </Animated.View>
        </Pointed>
      )}
      {(food || shopping) && <DeliveryTracker {...ended} />}
      {ended.attempt.recipe.id === 'maps' ? <AppText variant="lead">{step.hint[language]}</AppText> : food ? <FoodSummary session={ended.session} /> : shopping ? (
        <>
          <ShopOrderSummary order={ended} />
          <AppText variant="small">{shop.noOrder[language]}</AppText>
        </>
      ) : <ReceiptCard paid {...ended} />}
      {ended.attempt.recipe.id === 'upi-mobile' && checkout.completed && (
        <PressLink href="/upi-history" label={history} style={{ minHeight: layout.touch, justifyContent: 'center' }}>
          <AppText variant="control" style={{ color: payTheme.link }}>{history} →</AppText>
        </PressLink>
      )}
      {inlineActions && actions}
      {checkout.completed && <AppText variant="small">UPI · {checkout.completed.reference}</AppText>}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  actions: { gap: spacing.sm },
  tick: { alignSelf: 'center' },
});
