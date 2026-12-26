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
import { colors, layout, radius, spacing } from '@/theme';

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
  const width = Math.max(layout.touch, Math.ceil(40 * fontScale));
  const stride = width + spacing.sm;
  const row = useRef<ComponentRef<typeof ScrollView>>(null);
  const [viewport, setViewport] = useState(0);
  const [first, setFirst] = useState(0);
  const left = first * stride;
  const selectedVisible = chosen * stride >= left - 1 && (chosen + 1) * stride <= left + viewport + 1;
  const anchor = selectedVisible ? chosen : first;
  const date = addDays(today, anchor);
  const month = datePart(date, language, { month: 'long' });

  // Resizing the row or clearing a hint must not undo a manual swipe.
  const last = useRef<{ chosen: number; target?: number } | null>(null);
  useEffect(() => {
    if (!viewport) return;
    const previous = last.current;
    last.current = { chosen, target };
    if (previous?.chosen === chosen && (target === undefined || previous.target === target)) return;
    const x = (target ?? chosen) * stride - (viewport - stride) / 2;
    row.current?.scrollTo({ x: Math.max(0, Math.min(days * stride - viewport, x)), animated: !reduced });
  }, [chosen, target, viewport, stride, reduced, days]);

  return (
    <View style={styles.row}>
      <Press
        ref={trigger}
        label={`${t.calendar}, ${month} ${date.getFullYear()}`}
        onPress={() => open(monthIndex(today, anchor))}
        style={styles.month}>
        <SymbolView name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
          size={24} tintColor={colors.action} />
        <AppText variant="small" style={styles.monthName}>{month}</AppText>
        <AppText variant="small">{date.getFullYear()}</AppText>
      </Press>
      <ScrollView
        ref={row}
        horizontal
        directionalLockEnabled
        bounces={false}
        style={styles.scroll}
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
          const note = offset === 0 ? t.today : day.getDate() === 1 ? datePart(day, language, { month: 'long' }) : '';
          return (
            <View key={offset} style={{ width, justifyContent: 'flex-end' }}>
              <AppText variant="small" style={styles.note} numberOfLines={1}>{note}</AppText>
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
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xs },
  month: {
    width: '36%', minWidth: layout.touch, minHeight: layout.touch,
    paddingHorizontal: spacing.xs, marginBottom: spacing.xs,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.line, borderRadius: radius.control, borderCurve: 'continuous',
  },
  monthName: { color: colors.action, textAlign: 'center' },
  scroll: { flex: 1 },
  dates: { padding: spacing.xs, gap: spacing.sm },
  note: { textAlign: 'center', color: colors.action },
  chip: {
    minHeight: layout.touch, paddingVertical: spacing.xs, alignItems: 'center', justifyContent: 'center',
    borderRadius: radius.control, borderCurve: 'continuous', backgroundColor: colors.card,
    borderWidth: 1, borderColor: colors.line,
  },
  selected: { backgroundColor: colors.action, borderColor: colors.action },
  day: { fontVariant: ['tabular-nums'] },
  onAction: { color: colors.onAction },
});
