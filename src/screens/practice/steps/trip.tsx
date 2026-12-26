import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Press } from '@/components/press';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useStrings } from '@/i18n/language';
import { actedWait, motion } from '@/motion';
import { formatInr } from '@/recipe/describe';
import type { Trip, TripStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { Highlight, StepScreen } from '@/screens/practice/step-screen';
import { useDateLine } from '@/screens/practice/use-date-line';
import { colors, radius, spacing } from '@/theme';

export function TripScreen({ step }: { step: TripStep }) {
  const t = useStrings();
  const { session, caption, dispatch, language } = usePractice();
  const { goOn } = usePracticeNav();
  const subtitle = useDateLine();
  const [loading, setLoading] = useState(true);
  const chosen = step.trips.find(({ id }) => id === session.choices[step.field]);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), actedWait.list);
    return () => clearTimeout(timer);
  }, []);

  return (
    <StepScreen
      id={step.id}
      title={step.title[language]}
      subtitle={subtitle}
      footerShown={!loading && chosen !== undefined}
      footer={
        <View style={styles.footer}>
          <AppText variant="lead" style={styles.price}>
            {formatInr(chosen?.priceInr ?? 0)}
          </AppText>
          <Button label={t.goOn} onPress={() => goOn(step.id)} />
        </View>
      }>
      {loading ? (
        <Skeletons count={step.trips.length} label={t.findingBuses} />
      ) : (
        <Animated.View style={[styles.list, fadeIn]}>
          {step.trips.map((trip) => (
            <Highlight
              key={trip.id}
              on={caption?.highlight?.field === step.field && caption.highlight.value === trip.id}>
              <TripCard
                trip={trip}
                selected={trip === chosen}
                onPress={() => dispatch(trip.available
                  ? { type: 'choose', field: step.field, value: trip.id }
                  : { type: 'unavailable' })}
              />
            </Highlight>
          ))}
        </Animated.View>
      )}
    </StepScreen>
  );
}

function TripCard({ trip, selected, onPress }: { trip: Trip; selected: boolean; onPress: () => void }) {
  const t = useStrings();
  const { language } = usePractice();
  const price = trip.available ? formatInr(trip.priceInr) : t.soldOut;
  const name = trip.name[language];
  const times = `${trip.departs} – ${trip.arrives}`;
  return (
    <Press
      label={[name, times, trip.duration[language], trip.detail[language], price].join(', ')}
      selected={selected}
      onPress={onPress}
      style={[styles.card, selected && styles.chosen, !trip.available && styles.soldOut]}>
      <View style={styles.line}>
        <AppText variant="lead" style={styles.numbers}>
          {times}
        </AppText>
        <AppText variant={trip.available ? 'lead' : 'control'} style={!trip.available && styles.muted}>
          {price}
        </AppText>
      </View>
      <AppText variant="control">{name}</AppText>
      <AppText variant="small">
        {trip.duration[language]} · {trip.detail[language]}
      </AppText>
    </Press>
  );
}

/** Grey cards in the shape of the real ones, as a real app shows while it searches. */
export function Skeletons({ count, label }: { count: number; label: string }) {
  const reducedMotion = useReducedMotion();
  return (
    <View style={styles.list} role="status" aria-label={label}>
      {Array.from({ length: count }, (_, index) => (
        <View key={index} style={styles.card}>
          <Animated.View
            style={[
              styles.bones,
              !reducedMotion && {
                animationName: { from: { opacity: 1 }, to: { opacity: 0.45 } },
                animationDuration: motion.skeleton,
                animationIterationCount: 'infinite',
                animationDirection: 'alternate',
              },
            ]}>
            <View style={[styles.bone, { width: '65%', height: 22 }]} />
            <View style={[styles.bone, { width: '45%', height: 18 }]} />
            <View style={[styles.bone, { width: '80%', height: 14 }]} />
          </Animated.View>
        </View>
      ))}
    </View>
  );
}

export const fadeIn = {
  animationName: { from: { opacity: 0 } },
  animationDuration: motion.choice,
  animationTimingFunction: motion.easeOut,
} as const;

const styles = StyleSheet.create({
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  price: { flexGrow: 1, fontVariant: ['tabular-nums'] },
  list: { gap: spacing.md },
  card: {
    minHeight: 122,
    padding: spacing.lg,
    borderWidth: 2,
    borderColor: colors.card,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
  },
  chosen: { borderColor: colors.action },
  soldOut: { borderColor: colors.actionSoft, backgroundColor: colors.page },
  line: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: spacing.md },
  numbers: { fontVariant: ['tabular-nums'] },
  muted: { color: colors.muted },
  bones: { gap: spacing.md, paddingTop: spacing.xs },
  bone: { borderRadius: radius.control, backgroundColor: colors.actionSoft },
});
