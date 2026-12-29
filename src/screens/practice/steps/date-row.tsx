import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState, type ComponentRef, type Ref } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useStrings } from '@/i18n/language';
import { addDays, monthIndex } from '@/recipe/attempt';
import { datePart, formatDate } from '@/recipe/describe';
import { usePractice } from '@/screens/practice/provider';
import { Highlight } from '@/screens/practice/step-screen';
import { colors, layout, radius, spacing, type as typography } from '@/theme';

type Props = {
  trigger: Ref<ComponentRef<typeof View>>;
  days: number;
  chosen: number;
  target?: number;
  choose: (offset: number) => void;
  open: (month: number) => void;
};

export function DateRow({ trigger, days, chosen, target, choose, open }: Props) {
  const { attempt: { today }, language, activity } = usePractice();
  const t = useStrings();
  const reduced = useReducedMotion();
  const { fontScale } = useWindowDimensions();
  // The browser and A+ can enlarge text independently of the system font scale.
  const [yearHeight, setYearHeight] = useState(0);
  const scale = Math.max(fontScale, yearHeight / typography.small.lineHeight);
  const stacked = scale >= layout.listScale;
  const width = Math.ceil(layout.touch * scale);
  const stride = width + spacing.sm;
  const row = useRef<ComponentRef<typeof ScrollView>>(null);
  const [viewport, setViewport] = useState(0);
  const [first, setFirst] = useState(0);
  const left = first * stride;
  const selectedVisible = chosen * stride >= left - 1 && (chosen + 1) * stride <= left + viewport + 1;
  const anchor = selectedVisible ? chosen : first;
  const date = addDays(today, anchor);
  const month = datePart(date, language, { month: 'long' });

  // Recenter when the date cells change size, but preserve swipes when a hint clears.
  const last = useRef<{ chosen: number; target?: number; stride: number } | null>(null);
  useEffect(() => {
    if (!viewport) return;
    const previous = last.current;
    last.current = { chosen, target, stride };
    if (previous?.stride === stride && previous.chosen === chosen && (target === undefined || previous.target === target)) return;
    const x = (target ?? chosen) * stride - (viewport - stride) / 2;
    row.current?.scrollTo({ x: Math.max(0, Math.min(days * stride - viewport, x)), animated: !reduced });
  }, [chosen, target, viewport, stride, reduced, days]);

  return (
    <View style={[styles.row, stacked && styles.stacked]}>
      <Press
        ref={trigger}
        label={`${t.calendar}, ${month} ${date.getFullYear()}`}
        onPress={() => open(monthIndex(today, anchor))}
        style={[styles.month, stacked && styles.wideMonth]}>
        <SymbolView name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
          size={24} tintColor={colors.action} />
        <AppText variant="small" style={styles.monthName}>{month}</AppText>
        <AppText variant="small" onLayout={event => setYearHeight(event.nativeEvent.layout.height)}>
          {date.getFullYear()}
        </AppText>
      </Press>
      <ScrollView
        ref={row}
        horizontal
        directionalLockEnabled
        bounces={false}
        style={!stacked && styles.scroll}
        contentContainerStyle={styles.dates}
        onLayout={event => setViewport(event.nativeEvent.layout.width)}
        onScroll={event => {
          activity();
          const index = Math.round(event.nativeEvent.contentOffset.x / stride);
          setFirst(Math.min(days - 1, Math.max(0, index)));
        }}
        scrollEventThrottle={32}
        showsHorizontalScrollIndicator={false}>
        {Array.from({ length: days }, (_, offset) => {
          const day = addDays(today, offset);
          const selected = chosen === offset;
          const note = datePart(day, language, { month: 'short' });
          return (
            <View key={offset} style={{ width, justifyContent: 'flex-end' }}>
              <Highlight on={target === offset}>
                <Press
                  label={formatDate(day, language) + (offset === 0 ? ', ' + t.today : '')}
                  selected={selected}
                  onPress={() => choose(offset)}
                  style={[styles.chip, selected && styles.selected]}>
                  <AppText variant="lead" style={[styles.day, selected && styles.onAction]}>{day.getDate()}</AppText>
                  <AppText variant="small" style={selected && styles.onAction}>
                    {datePart(day, language, { weekday: 'short' })}
                  </AppText>
                  <AppText variant="small" style={selected && styles.onAction}>{note}</AppText>
                </Press>
              </Highlight>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.xs },
  stacked: { flexDirection: 'column' },
  month: {
    minWidth: '29%', minHeight: layout.touch,
    paddingHorizontal: spacing.xs, marginVertical: spacing.xs,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.line, borderRadius: radius.control, borderCurve: 'continuous',
  },
  wideMonth: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  monthName: { color: colors.action, textAlign: 'center' },
  scroll: { flex: 1 },
  dates: { padding: spacing.xs, gap: spacing.sm },
  chip: {
    minHeight: layout.touch, paddingVertical: spacing.xs, alignItems: 'center', justifyContent: 'center',
    borderRadius: radius.control, borderCurve: 'continuous', backgroundColor: colors.card,
    borderWidth: 1, borderColor: colors.line,
  },
  selected: { backgroundColor: colors.action, borderColor: colors.action },
  day: { fontVariant: ['tabular-nums'] },
  onAction: { color: colors.onAction },
});
