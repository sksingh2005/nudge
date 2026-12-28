import { sortServices, type Sort } from '@/recipe/travel-sort';
import { AvailabilityFilter, TravelSort } from './travel-sort';
import { SymbolView } from 'expo-symbols';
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
import { words } from '@/recipe/pay-home';
import type { Trip, TripStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { Highlight, StepScreen } from '@/screens/practice/step-screen';
import { useDateLine } from '@/screens/practice/use-date-line';
import { needsBusDateReminder } from '@/session/practice';
import { colors, layout, radius, spacing } from '@/theme';

export function TripScreen({ step }: { step: TripStep }) {
  const t = useStrings();
  const practice = usePractice();
  const { session, caption, dispatch, language } = practice;
  const { goOn, returnTo } = usePracticeNav();
  const remindDate = needsBusDateReminder(practice);
  const subtitle = useDateLine();
  const [sort, setSort] = useState<Sort | null>(null);
  const [available,setAvailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const chosen = step.trips.find(({ id }) => id === session.choices[step.field]);
  const extra = chosen && chosen.priceInr - Math.min(...step.trips.filter(trip => trip.available).map(trip => trip.priceInr));

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), actedWait.list);
    return () => clearTimeout(timer);
  }, []);

  return (
    <StepScreen
      id={step.id}
      title={step.title[language]}
      subtitle={remindDate ? undefined : subtitle}
      footerShown={!loading && chosen !== undefined}
      footer={
        <View style={styles.footer}>
          <View style={styles.price}>
            <AppText variant="lead">{formatInr(chosen?.priceInr ?? 0)}</AppText>
            {practice.attempt.busMode === 'explore' && extra !== undefined && extra > 0 && (
              <AppText variant="small" accessibilityLiveRegion="polite">
                {words('एसी के लिए', 'एसीसाठी', 'AC costs')[language]} {formatInr(extra)} {words('ज़्यादा', 'जास्त', 'more')[language]}
              </AppText>
            )}
          </View>
          <Button label={t.goOn} onPress={() => goOn(step.id)} />
        </View>
      }>
      {remindDate && (
        <Press label={`${t.date}, ${subtitle}, ${t.change}`} onPress={() => returnTo('date')} style={styles.reminder}>
          <AppText variant="control" style={styles.price}>{subtitle}</AppText>
          <AppText variant="control" style={styles.change}>{t.change}</AppText>
        </Press>
      )}
      {loading ? (
        <Skeletons count={step.trips.length} label={t.findingBuses} />
      ) : (
        <Animated.View style={[styles.list, fadeIn]}>
          <TravelSort value={sort} change={setSort} />
          {step.trips.some(trip=>!trip.available) && <AvailabilityFilter label={words('खाली सीटों वाली बसें','जागा असलेल्या बस','Seats available')[language]} active={available} change={setAvailable}/>}
          {sortServices(step.trips, sort).filter(trip=>!available || trip.available).map((trip) => (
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
  const { language, attempt } = usePractice();
  const map = attempt.recipe.steps.find(step => step.kind === 'seat');
  const free = map && trip.available ? map.rows * 4 - map.taken.length : 0;
  const availability = words(free + ' सीटें खाली', free + ' जागा मोकळ्या', free + ' seats free')[language];
  const price = trip.available ? formatInr(trip.priceInr) : t.soldOut;
  const name = trip.name[language];
  const times = `${trip.departs} – ${trip.arrives}`;
  return (
    <Press
      label={[name, times, trip.duration[language], trip.detail[language], price, trip.available && availability].filter(Boolean).join(', ')}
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
      <View style={styles.operator}>
        <AppText variant="control" style={styles.operatorName}>{name}</AppText>
        {selected && (
          <SymbolView
            aria-hidden
            name={{ ios: 'checkmark', android: 'check', web: 'check' }}
            size={layout.icon}
            tintColor={colors.action}
          />
        )}
      </View>
      <View style={styles.line}>
        <AppText variant="small">{trip.duration[language]} · {trip.detail[language]}</AppText>
        {trip.available && <AppText variant="small" style={{ color: colors.action }}>{availability}</AppText>}
      </View>
    </Press>
  );
}

/** Placeholder rows in the shape of the results while the practice app searches. */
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
  reminder: {
    flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm,
    backgroundColor: colors.companionSoft, borderRadius: radius.control, padding: spacing.md,
  },
  change: { color: colors.action, textDecorationLine: 'underline' },
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  price: { flexGrow: 1, fontVariant: ['tabular-nums'] },
  list: { gap: spacing.sm },
  card: {
    minHeight: layout.rowTouch,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderWidth: 1, borderRadius:radius.tile, gap:spacing.xs,
    borderColor: colors.actionSoft,
    backgroundColor: colors.card,
  },
  chosen: { borderColor: colors.bus, borderWidth: 2, backgroundColor: colors.paper },
  soldOut: { backgroundColor: colors.page },
  line: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: spacing.md },
  operator: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  operatorName: { flex: 1 },
  numbers: { fontVariant: ['tabular-nums'] },
  muted: { color: colors.muted },
  bones: { gap: spacing.md, paddingTop: spacing.xs },
  bone: { borderRadius: radius.control, backgroundColor: colors.actionSoft },
});
