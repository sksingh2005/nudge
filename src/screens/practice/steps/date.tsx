import { useEffect, useRef, type ComponentRef } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { useStrings } from '@/i18n/language';
import { motion } from '@/motion';
import { addDays } from '@/recipe/attempt';
import { describeRoute, formatDate } from '@/recipe/describe';
import type { DateStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { StepScreen } from '@/screens/practice/step-screen';
import { DateRow } from '@/screens/practice/steps/date-row';
import { DateSheet } from '@/screens/practice/steps/date-sheet';
import { colors, radius, spacing } from '@/theme';

type Target = ComponentRef<typeof View>;

export function DateScreen({ step }: { step: DateStep }) {
  const t = useStrings();
  const { attempt, session, caption, nudges, dispatch, language } = usePractice();
  const { goOn } = usePracticeNav();
  const route = describeRoute(attempt, session.choices, language);
  const chosen = Number(session.choices[step.field] ?? 0);
  const wanted = Number(attempt.wants[step.field]);
  const { calendar } = session;
  const open = calendar !== undefined;
  const explained = attempt.recipe.rules.some(
    rule => rule.field === step.field && session.explained.includes(rule.mistakeId),
  );
  const target = chosen !== wanted && (explained || nudges === 2 || caption?.highlight?.field === step.field)
    ? wanted : undefined;
  const content = useRef<Target>(null);
  const trigger = useRef<Target>(null);
  const close = useRef<Target>(null);
  const restore = useRef(false);

  useEffect(() => {
    if (process.env.EXPO_OS === 'web' && content.current) {
      // aria-hidden alone leaves the controls behind the sheet in the tab order.
      (content.current as unknown as HTMLElement).inert = open;
    }
    if (!open && !restore.current) return;
    restore.current = open;
    // The entering animation briefly hides the sheet on web.
    const timer = setTimeout(() => {
      const control = open ? close.current : trigger.current;
      if (!control) return;
      if (process.env.EXPO_OS === 'web') control.focus();
      else AccessibilityInfo.sendAccessibilityEvent(control, 'focus');
    }, open ? motion.sheet : 0);
    return () => clearTimeout(timer);
  }, [open]);

  const choose = (value: number) => dispatch({ type: 'choose', field: step.field, value });
  const show = (month?: number) => dispatch({ type: 'calendar', month });

  return (
    <View style={styles.screen}>
      <View ref={content} style={styles.screen} aria-hidden={open} pointerEvents={open ? 'none' : 'auto'}>
        <StepScreen id={step.id} title={step.title[language]}>
          <View style={styles.card}>
            <View style={styles.route}>
              <View style={styles.markers} aria-hidden>
                <View style={styles.dot} />
                <View style={styles.line} />
                <View style={styles.square} />
              </View>
              <View style={styles.screen}>
                <View style={styles.place}>
                  <AppText variant="small">{t.origin}</AppText>
                  <AppText variant="lead">{route.from}{route.fromCode && ` · ${route.fromCode}`}</AppText>
                </View>
                <View style={[styles.place, styles.destination]}>
                  <AppText variant="small">{t.destination}</AppText>
                  <AppText variant="lead">{route.to}{route.toCode && ` · ${route.toCode}`}</AppText>
                </View>
              </View>
            </View>
            <View>
              <AppText variant="small">{t.journeyDate}</AppText>
              <AppText variant="lead" aria-live="polite">{formatDate(addDays(attempt.today, chosen), language)}</AppText>
              <DateRow
                trigger={trigger}
                days={step.days}
                chosen={chosen}
                target={open ? undefined : target}
                choose={choose}
                open={month => show(month)}
              />
            </View>
            <Button label={step.search[language]} onPress={() => goOn(step.id)} />
          </View>
        </StepScreen>
      </View>
      <DateSheet
        close={close}
        month={calendar}
        days={step.days}
        chosen={chosen}
        target={target}
        choose={choose}
        show={show}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  card: {
    backgroundColor: colors.card, borderRadius: radius.card, padding: spacing.lg, gap: spacing.lg,
  },
  route: {
    backgroundColor: colors.page, borderRadius: radius.control, flexDirection: 'row',
    paddingHorizontal: spacing.lg, gap: spacing.md,
  },
  markers: { alignItems: 'center', paddingVertical: spacing.xl },
  dot: { width: 14, height: 14, borderWidth: 4, borderColor: colors.action, borderRadius: radius.full },
  line: { width: 2, flex: 1, backgroundColor: colors.action },
  square: { width: 14, height: 14, borderWidth: 4, borderColor: colors.action },
  place: { paddingVertical: spacing.sm },
  destination: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
});
