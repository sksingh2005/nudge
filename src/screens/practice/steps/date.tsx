import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Press } from '@/components/press';
import { useStrings } from '@/i18n/language';
import type { Language } from '@/i18n/strings';
import { addDays } from '@/recipe/attempt';
import { datePart, describe, formatDate } from '@/recipe/describe';
import type { DateStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { Highlight, StepScreen } from '@/screens/practice/step-screen';
import { colors, layout, radius, spacing } from '@/theme';

export function DateScreen({ step }: { step: DateStep }) {
  const t = useStrings();
  const { attempt, session, caption, dispatch, language } = usePractice();
  const { goOn } = usePracticeNav();
  const { route } = attempt.recipe;
  const chosen = session.choices[step.field];

  return (
    <StepScreen
      id={step.id}
      title={step.title[language]}
      subtitle={`${route.from[language]} → ${route.to[language]}`}
      footerShown={chosen !== undefined}
      footer={
        <View style={styles.footer}>
          <AppText variant="control" style={styles.summary}>
            {chosen === undefined ? '' : describe(step.field, chosen, attempt, language)}
          </AppText>
          <Button label={t.goOn} onPress={() => goOn(step.id)} />
        </View>
      }>
      {monthsFrom(attempt.today, step.days).map((month) => (
        <Month key={month[0].offset} days={month} language={language}>
          {({ offset, date }) => (
            <Highlight
              key={offset}
              on={caption?.highlight?.field === step.field && caption.highlight.value === offset}
              style={styles.cell}>
              <Press
                label={formatDate(date, language)}
                selected={offset === chosen}
                disabled={offset < 0 || offset >= step.days}
                onPress={() => dispatch({ type: 'choose', field: step.field, value: offset })}
                style={[styles.day, offset === chosen && styles.chosen]}>
                <AppText
                  variant={offset < 0 || offset >= step.days ? 'body' : 'control'}
                  style={[
                    (offset < 0 || offset >= step.days) && styles.closed,
                    offset === chosen && styles.onAction,
                  ]}>
                  {date.getDate()}
                </AppText>
              </Press>
            </Highlight>
          )}
        </Month>
      ))}
    </StepScreen>
  );
}

type Day = { offset: number; date: Date };

function Month({
  days,
  language,
  children,
}: {
  days: Day[];
  language: Language;
  children: (day: Day) => React.ReactNode;
}) {
  const first = days[0].date;
  const blanks = first.getDay();
  return (
    <View style={styles.month}>
      <AppText variant="control" accessibilityRole="header" style={styles.monthName}>
        {datePart(first, language, { month: 'long' })} {first.getFullYear()}
      </AppText>
      <View style={styles.week} aria-hidden>
        {/* 4 January 2026 is a Sunday, so these are the seven weekdays in order. */}
        {[4, 5, 6, 7, 8, 9, 10].map((date) => (
          <AppText key={date} variant="small" maxFontSizeMultiplier={1.2} style={styles.weekday}>
            {datePart(new Date(2026, 0, date), language, { weekday: 'short' })}
          </AppText>
        ))}
      </View>
      <View style={styles.grid}>
        {blanks > 0 && <View style={{ width: `${(blanks * 100) / 7}%` }} />}
        {days.map(children)}
      </View>
    </View>
  );
}

/** From the week with today to the end of the last month on sale. Past weeks would only push the right day down. */
function monthsFrom(today: Date, days: number): Day[][] {
  const last = addDays(today, days - 1);
  const months: Day[][] = [];
  const weekStart = Math.max(1, today.getDate() - today.getDay());
  let first = new Date(today.getFullYear(), today.getMonth(), weekStart);
  let offset = weekStart - today.getDate();
  while (first <= last) {
    const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate() - first.getDate() + 1;
    const start = offset;
    months.push(Array.from({ length }, (_, i) => ({ offset: start + i, date: addDays(today, start + i) })));
    offset += length;
    first = new Date(first.getFullYear(), first.getMonth() + 1, 1);
  }
  return months;
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  summary: { flexGrow: 1, flexBasis: 140 },
  month: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
  },
  monthName: { paddingHorizontal: spacing.sm, paddingBottom: spacing.sm },
  week: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center' },
  // Leaves room for the ring on the first week.
  grid: { paddingTop: spacing.xs, flexDirection: 'row', flexWrap: 'wrap' },
  // Seven to a row leaves about 46 px each on a small phone, so the height makes up the target.
  cell: { width: `${100 / 7}%`, height: layout.touch, padding: 1 },
  day: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.card,
    borderCurve: 'continuous',
  },
  chosen: { backgroundColor: colors.action },
  closed: { color: colors.line },
  onAction: { color: colors.onAction },
});
