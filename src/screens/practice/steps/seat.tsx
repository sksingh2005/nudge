import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Press } from '@/components/press';
import { useStrings } from '@/i18n/language';
import { formatInr } from '@/recipe/describe';
import { seatPlace } from '@/recipe/attempt';
import type { SeatStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { Highlight, StepScreen } from '@/screens/practice/step-screen';
import { useDateLine } from '@/screens/practice/use-date-line';
import { totalInr } from '@/session/session';
import { colors, layout, radius, spacing } from '@/theme';

type SeatState = 'free' | 'taken' | 'chosen';

export function SeatScreen({ step }: { step: SeatStep }) {
  const t = useStrings();
  const { attempt, session, caption, dispatch, language } = usePractice();
  const { goOn } = usePracticeNav();
  const subtitle = useDateLine();
  const chosen = session.choices[step.field] as number | undefined;
  const place = (seat: number) => t[seatPlace(seat)];

  function renderSeat(seat: number) {
    const taken = step.taken.includes(seat);
    const state: SeatState = taken ? 'taken' : seat === chosen ? 'chosen' : 'free';
    return (
      <Highlight
        key={seat}
        on={caption?.highlight?.field === step.field && caption.highlight.value === seat}>
        <Press
          label={`${t.seat} ${seat}, ${place(seat)}, ${t[state]}`}
          selected={state === 'chosen'}
          onPress={() => dispatch(taken ? { type: 'unavailable' } : { type: 'choose', field: step.field, value: seat })}
          style={[styles.seat, styles[state]]}>
          <AppText variant="control" maxFontSizeMultiplier={1.4} style={styles[`${state}Text`]}>
            {seat}
          </AppText>
        </Press>
      </Highlight>
    );
  }

  return (
    <StepScreen
      id={step.id}
      title={step.title[language]}
      subtitle={subtitle}
      footerShown={chosen !== undefined}
      footer={
        <View style={styles.footer}>
          <View style={styles.summary}>
            <AppText variant="lead">{formatInr(totalInr(session, attempt))}</AppText>
            {chosen !== undefined && (
              <AppText variant="small">
                {t.seat} {chosen}, {place(chosen)}
              </AppText>
            )}
          </View>
          <Button label={t.goOn} onPress={() => goOn(step.id)} />
        </View>
      }>
      <View style={styles.legend}>
        {(['free', 'taken', 'chosen'] as const).map((state) => (
          <View key={state} style={styles.key}>
            <View style={[styles.swatch, styles[state]]} />
            <AppText variant="small">{t[state]}</AppText>
          </View>
        ))}
      </View>
      <View style={styles.bus}>
        <View style={styles.driver}>
          <SymbolView
            name={{ ios: 'steeringwheel', android: 'search_hands_free', web: 'search_hands_free' }}
            size={28}
            tintColor={colors.muted}
          />
          <AppText variant="small">{t.driver}</AppText>
        </View>
        {Array.from({ length: step.rows }, (_, row) => (
          <View key={row} style={styles.row}>
            <View style={styles.pair}>{[1, 2].map((n) => renderSeat(row * 4 + n))}</View>
            <View style={styles.pair}>{[3, 4].map((n) => renderSeat(row * 4 + n))}</View>
          </View>
        ))}
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  summary: { flexGrow: 1 },
  legend: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center',
    columnGap: spacing.lg, rowGap: spacing.sm, paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.actionSoft,
  },
  key: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  swatch: { width: 22, height: 22, borderRadius: 6 },
  bus: {
    alignSelf: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sheet,
    borderCurve: 'continuous',
    backgroundColor: colors.page,
  },
  driver: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderColor: colors.actionSoft,
  },
  row: { flexDirection: 'row', gap: spacing.xxl },
  pair: { flexDirection: 'row', gap: spacing.sm },
  seat: {
    width: layout.touch,
    height: layout.touch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.control,
    borderCurve: 'continuous',
  },
  free: { borderWidth: 1.5, borderColor: colors.action, backgroundColor: colors.card },
  taken: { backgroundColor: colors.actionSoft },
  chosen: { backgroundColor: colors.action },
  freeText: { color: colors.ink },
  takenText: { color: colors.muted, textDecorationLine: 'line-through' },
  chosenText: { color: colors.onAction },
});
