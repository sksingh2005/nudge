import { sortServices, type Sort } from '@/recipe/travel-sort';
import { AvailabilityFilter, TravelSort } from './travel-sort';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Press } from '@/components/press';
import { railStrings } from '@/i18n/strings';
import { actedWait } from '@/motion';
import { describeRoute, formatInr } from '@/recipe/describe';
import { words } from '@/recipe/pay-home';
import { railChoice, waitlistPosition } from '@/recipe/rail';
import type { RailStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { Highlight, StepScreen } from '@/screens/practice/step-screen';
import { Skeletons, fadeIn } from '@/screens/practice/steps/trip';
import { useDateLine } from '@/screens/practice/use-date-line';
import { totalInr } from '@/session/session';
import { colors, layout, radius, spacing } from '@/theme';

export function RailScreen({ step }: { step: RailStep }) {
  const { attempt, session, caption, dispatch, language } = usePractice();
  const { goOn } = usePracticeNav();
  const [sort, setSort] = useState<Sort | null>(null);
  const [confirmed,setConfirmed] = useState(false);
  const [loading, setLoading] = useState(true);
  const { fontScale } = useWindowDimensions();
  const warning = words('सीट पक्की नहीं है', 'जागा निश्चित नाही', 'No confirmed berth')[language];
  const date = useDateLine();
  const rail = railStrings[language];
  const route = describeRoute(attempt, session.choices, language);
  const picked = railChoice(step, session.choices[step.field]);
  const waitlisted = waitlistPosition(attempt, picked?.travelClass.id);
  const hasWaitlist = step.trains.some(train=>train.classes.some(option=>waitlistPosition(attempt,option.id)!==undefined));
  const visibleTrains = confirmed ? step.trains.map(train=>({...train, classes: train.classes.filter(option=>waitlistPosition(attempt,option.id)===undefined)})).filter(train=>train.classes.length) : step.trains;
  const total = totalInr(session, attempt);
  const status = waitlisted === undefined ? rail.available.replace('{count}', String(picked?.travelClass.seats)) : `WL ${waitlisted}`;

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), actedWait.list);
    return () => clearTimeout(timer);
  }, []);

  return (
    <StepScreen
      id={step.id}
      title={step.title[language]}
      subtitle={date}
      footerShown={!loading && !!picked && (!confirmed || waitlisted===undefined)}
      footer={
        <View style={styles.footer}>
          <View style={styles.selectedInfo} aria-live="polite">
            <AppText variant="lead" style={styles.numbers}>{formatInr(total)}</AppText>
            {picked && <AppText variant="small">{status}</AppText>}
          </View>
          <Button label={step.next[language]} disabled={!picked || loading || (confirmed && waitlisted!==undefined)} onPress={() => goOn(step.id)} />
        </View>
      }>
      <View style={styles.route}>
        <AppText variant="control">{route.from} → {route.to}</AppText>
      </View>
      {loading ? <Skeletons count={step.trains.length} label={rail.finding} /> : (
        <Animated.View style={[styles.list, fadeIn]}>
          <TravelSort value={sort} change={setSort} />
          {hasWaitlist && <AvailabilityFilter label={words('सिर्फ़ पक्की सीटें','फक्त पक्क्या जागा','Confirmed only')[language]} active={confirmed} change={setConfirmed}/>}
          {!visibleTrains.length && <AppText>{words('पक्की सीट उपलब्ध नहीं','पक्की जागा नाही','No confirmed seats available')[language]}</AppText>}
          {sortServices(visibleTrains, sort, id => waitlistPosition(attempt, id) === undefined).map(train => (
            <View key={train.number} style={styles.card}>
              <View style={styles.trainName}>
                <AppText variant="lead" accessibilityRole="header" style={styles.words}>{train.name[language]}</AppText>
                <AppText variant="small" style={styles.numbers}>{train.number}</AppText>
              </View>
              <AppText style={styles.numbers}>
                {route.fromCode} {train.departs} → {train.arrives} {route.toCode} · {train.duration[language]}
              </AppText>
              <View style={styles.classes}>
                {train.classes.map(option => {
                  const selected = option === picked?.travelClass;
                  const position = waitlistPosition(attempt, option.id);
                  const availability = position === undefined ? rail.available.replace('{count}', String(option.seats)) : `WL ${position} · ${rail.waitlisted}`;
                  const price = formatInr(option.priceInr + (attempt.recipe.bookingFeeInr ?? 0));
                  return (
                    <Highlight key={option.id} style={[styles.classWrap, fontScale >= layout.listScale && { flexBasis: '100%' }]}
                      on={caption?.highlight?.field === step.field && caption.highlight.value === option.id}>
                      <Press
                        label={[train.name[language], option.label[language], option.code, availability, price, position === undefined ? null : warning].filter(Boolean).join(', ')}
                        accessibilityState={{ selected }}
                        selected={selected}
                        onPress={() => dispatch({ type: 'choose', field: step.field, value: option.id })}
                        style={[styles.classOption, selected && styles.selected]}>
                        <View style={styles.classTitle}>
                          <AppText variant="control" style={styles.words}>{option.label[language]} · {option.code}</AppText>
                          {selected && (
                            <SymbolView
                              aria-hidden
                              name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                              size={layout.icon}
                              tintColor={colors.action}
                            />
                          )}
                        </View>
                        <AppText variant="lead" style={styles.numbers}>{price}</AppText>
                        <AppText variant="small" style={position === undefined ? styles.available : styles.waiting}>{availability}</AppText>
                        {position !== undefined && <AppText variant="small" style={styles.waiting}>{warning}</AppText>}
                      </Press>
                    </Highlight>
                  );
                })}
              </View>
            </View>
          ))}
        </Animated.View>
      )}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  route: { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line, paddingBottom: spacing.sm },
  list: { gap: spacing.sm },
  card: { padding:spacing.md, gap:spacing.sm, borderWidth:1,borderColor:colors.actionSoft,borderRadius:radius.tile,backgroundColor:colors.card },
  trainName: { flexDirection: 'row', columnGap: spacing.md, alignItems: 'center' },
  words: { flex: 1 },
  classes: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  classWrap: { flexBasis: 132, flexGrow: 1 },
  classOption: { minHeight: layout.touch, height: '100%', borderRadius: radius.control, borderCurve: 'continuous', borderWidth: 1, borderColor: colors.line, padding: spacing.sm },
  classTitle: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: spacing.xs },
  selected: { borderColor: colors.action, backgroundColor: colors.actionSoft },
  waiting: { color: colors.waitlist },
  available: { color: colors.action },
  numbers: { fontVariant: ['tabular-nums'] },
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  selectedInfo: { flexGrow: 1 },
});
