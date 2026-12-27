import { Redirect, useFocusEffect, useRouter } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { homeRoute } from '@/home-route';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useStrings } from '@/i18n/language';
import { motion } from '@/motion';
import type { TicketStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { StepScreen } from '@/screens/practice/step-screen';
import { TicketCard } from '@/screens/practice/ticket-card';
import { findMistakes } from '@/session/session';
import { colors, layout, spacing } from '@/theme';

/** The end of a right booking. The companion names what went well, and practice can go on. */
export function TicketScreen({ step }: { step: TicketStep }) {
  const t = useStrings();
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const { onceMore } = usePracticeNav();
  const { attempt, session, language, checkout } = usePractice();
  // A ticket is settled once it is booked. Starting over must not empty it as it slides away.
  const [booked] = useState({ session, attempt });

  // The booking is over, so Android's back button leaves instead of returning to payment.
  useFocusEffect(
    useCallback(() => {
      const back = BackHandler.addEventListener('hardwareBackPress', () => {
        router.dismissTo(homeRoute);
        return true;
      });
      return () => back.remove();
    }, [router]),
  );

  if (findMistakes(booked.session, booked.attempt).length > 0) {
    return <Redirect href={`/practice/${attempt.recipe.id}/what-if`} />;
  }

  return (
    <StepScreen
      id={step.id}
      title={step.title[language]}
      canGoBack={false}
      footer={
        <View style={styles.footer}>
          <Button label={t.onceMore} onPress={onceMore} />
          <Button secondary label={t.enough} onPress={() => router.dismissTo(homeRoute)} />
        </View>
      }>
      <Stack.Screen options={{ gestureEnabled: false }} />
      <Animated.View
        style={[
          styles.tick,
          {
            animationName: {
              from: { opacity: 0, transform: [{ scale: reducedMotion ? 1 : 0.9 }] },
            },
            animationDuration: motion.bar,
            animationTimingFunction: motion.easeOut,
          },
        ]}>
        <SymbolView
          name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
          size={layout.pictogram}
          tintColor={colors.action}
        />
      </Animated.View>
      <TicketCard {...booked} />
      {checkout.completed && <AppText variant="small">UPI · {checkout.completed.reference}</AppText>}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.sm },
  tick: { alignItems: 'flex-start' },
});
