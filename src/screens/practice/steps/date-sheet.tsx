import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState, type ComponentRef, type Ref } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useStrings } from '@/i18n/language';
import { motion } from '@/motion';
import { monthIndex } from '@/recipe/attempt';
import { datePart, formatDate } from '@/recipe/describe';
import { usePractice } from '@/screens/practice/provider';
import { Highlight } from '@/screens/practice/step-screen';
import { colors, layout, radius, spacing } from '@/theme';

type Props = {
  close: Ref<ComponentRef<typeof View>>;
  month?: number;
  days: number;
  chosen: number;
  target?: number;
  choose: (offset: number) => void;
  show: (month?: number) => void;
};

export function DateSheet({ close, month, days, chosen, target, choose, show }: Props) {
  const { attempt: { today }, language, activity } = usePractice();
  const t = useStrings();
  const reduced = useReducedMotion();
  const grid = useRef<ComponentRef<typeof ScrollView>>(null);
  const height = useRef(0);
  const row = useRef(0);
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    if (month === undefined) return;
    if (process.env.EXPO_OS === 'web') {
      const escape = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          show();
        }
      };
      document.addEventListener('keydown', escape);
      return () => document.removeEventListener('keydown', escape);
    }
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      show();
      return true;
    });
    return () => back.remove();
  }, [month, show]);

  if (month === undefined) return null;
  const current = month;
  const first = new Date(today.getFullYear(), today.getMonth() + month, 1);
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const start = Math.round((+first - +new Date(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000);
  const targetMonth = target === undefined ? undefined : monthIndex(today, target);

  function arrow(next: boolean) {
    const available = next ? current < monthIndex(today, days - 1) : current > 0;
    const point = targetMonth !== undefined && (next ? targetMonth > current : targetMonth < current);
    return (
      <Highlight on={point} style={styles.icon}>
        {available && (
          <Press label={next ? t.nextMonth : t.previousMonth}
            onPress={() => show(current + (next ? 1 : -1))} style={styles.icon}>
            <SymbolView
              name={next
                ? { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }
                : { ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
              size={26} tintColor={colors.action} />
          </Press>
        )}
      </Highlight>
    );
  }

  function reveal() {
    if (targetMonth !== month) return;
    grid.current?.scrollTo({ y: Math.max(0, row.current - (height.current - layout.touch) / 2), animated: false });
  }

  return (
    <Animated.View style={styles.overlay} entering={FadeIn.duration(motion.strip)} exiting={FadeOut.duration(motion.sheet)}>
      <Pressable style={StyleSheet.absoluteFill} accessible={false} tabIndex={-1} onPress={() => show()} />
      <Animated.View
        role="dialog"
        aria-label={t.chooseDate}
        onAccessibilityEscape={() => show()}
        onTouchStart={activity}
        entering={(reduced ? FadeIn : SlideInDown).duration(motion.sheet)}
        exiting={(reduced ? FadeOut : SlideOutDown).duration(motion.sheet)}
        style={styles.sheet}>
        <View style={styles.heading}>
          <AppText
            variant="lead"
            accessibilityRole="header"
            maxFontSizeMultiplier={layout.pinnedTextScale}
            style={styles.title}>
            {t.chooseDate}
          </AppText>
          <Press ref={close} label={t.close} onPress={() => show()} style={styles.icon}>
            <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={24} tintColor={colors.ink} />
          </Press>
        </View>
        <View style={styles.navigation}>
          {arrow(false)}
          <AppText variant="lead" aria-live="polite" maxFontSizeMultiplier={layout.pinnedTextScale} style={styles.month}>
            {datePart(first, language, { month: 'long', year: 'numeric' })}
          </AppText>
          {arrow(true)}
        </View>
        <View style={styles.week} aria-hidden onLayout={event => setNarrow(event.nativeEvent.layout.height > 36)}>
          {[4, 5, 6, 7, 8, 9, 10].map(day => (
            <AppText key={day} variant="small" maxFontSizeMultiplier={1.2} style={styles.weekday}>
              {datePart(new Date(2026, 0, day), language, { weekday: narrow ? 'narrow' : 'short' })}
            </AppText>
          ))}
        </View>
        <ScrollView key={month} ref={grid} style={styles.dates} onScroll={activity} scrollEventThrottle={200}
          onLayout={event => { height.current = event.nativeEvent.layout.height; reveal(); }}
          contentContainerStyle={styles.grid}>
          {Array.from({ length: first.getDay() }, (_, i) => <View key={'blank' + i} style={styles.cell} />)}
          {Array.from({ length }, (_, i) => {
            const offset = start + i;
            const date = new Date(first.getFullYear(), first.getMonth(), i + 1);
            const selected = chosen === offset;
            const disabled = offset < 0 || offset >= days;
            return (
              <View key={i} style={styles.cell} onLayout={offset === target ? event => {
                row.current = event.nativeEvent.layout.y;
                reveal();
              } : undefined}>
                <Highlight on={target === offset}>
                  <Press label={formatDate(date, language) + (offset === 0 ? ', ' + t.today : '')} selected={selected} disabled={disabled}
                    onPress={() => choose(offset)} style={[styles.day, selected && styles.selected]}>
                    <AppText
                      variant={disabled ? 'body' : 'control'}
                      maxFontSizeMultiplier={layout.pinnedTextScale}
                      style={[offset === 0 && { textDecorationLine: 'underline' }, disabled && styles.closed, selected && styles.onAction]}>
                      {i + 1}
                    </AppText>
                  </Press>
                </Highlight>
              </View>
            );
          })}
        </ScrollView>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, justifyContent: 'flex-end', backgroundColor: colors.scrim, overflow: 'hidden' },
  sheet: {
    maxHeight: '100%', backgroundColor: colors.card, borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet, borderCurve: 'continuous',
    paddingHorizontal: spacing.sm, paddingVertical: spacing.xs,
  },
  heading: {
    flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line, paddingLeft: spacing.sm,
  },
  title: { flex: 1 },
  navigation: {
    flexDirection: 'row', alignItems: 'center', marginVertical: spacing.xs, backgroundColor: colors.page,
  },
  icon: { width: layout.touch, height: layout.touch, alignItems: 'center', justifyContent: 'center' },
  month: { flex: 1, textAlign: 'center' },
  week: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.actionSoft },
  weekday: { flex: 1, textAlign: 'center' },
  // The scroll area reaches the edges of the sheet, so that it does not cut the ring.
  dates: { marginHorizontal: -spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingVertical: spacing.sm, paddingHorizontal: spacing.sm },
  cell: { width: '14.2857%', paddingHorizontal: 1 },
  day: { minHeight: layout.touch, alignItems: 'center', justifyContent: 'center', borderRadius: radius.control },
  selected: { backgroundColor: colors.action },
  closed: { color: colors.line },
  onAction: { color: colors.onAction },
});
