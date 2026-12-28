import { StyleSheet, View } from 'react-native';

import { useAccent } from '@/components/accent';
import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import type { Sort } from '@/recipe/travel-sort';
import { words } from '@/recipe/pay-home';
import { usePractice } from '@/screens/practice/provider';
import { colors, layout, radius, spacing } from '@/theme';

const labels = {
  departure: words('पहले रवाना', 'लवकर सुटणारी', 'Earliest departure'),
  fare: words('कम किराया', 'कमी भाडं', 'Lowest fare'),
  duration: words('कम समय', 'कमी वेळ', 'Shortest trip'),
};

export function AvailabilityFilter({
  label,
  active,
  change,
}: {
  label: string;
  active: boolean;
  change: (active: boolean) => void;
}) {
  const { activity } = usePractice();
  const accent = useAccent();
  return (
    <Press
      testID="available-only"
      label={label}
      selected={active}
      style={[
        styles.chip,
        { alignSelf: 'flex-start', borderColor: accent },
        active && { backgroundColor: accent },
      ]}
      onPress={() => {
        activity();
        change(!active);
      }}
    >
      <AppText variant="control" style={{ color: active ? colors.card : accent }}>
        {active ? '✓ ' : ''}
        {label}
      </AppText>
    </Press>
  );
}

export function TravelSort({ value, change }: { value: Sort | null; change: (sort: Sort | null) => void }) {
  const { language, activity } = usePractice();
  const accent = useAccent();
  return (
    <View style={styles.row}>
      {(['departure', 'fare', 'duration'] as const).map((key) => {
        const active = value === key;
        const label = labels[key][language];
        return (
          <Press
            key={key}
            testID={'sort-' + key}
            label={label}
            selected={active}
            onPress={() => {
              activity();
              change(active ? null : key);
            }}
            style={[styles.chip, active && { backgroundColor: accent, borderColor: accent }]}
          >
            <AppText variant="small" style={{ color: active ? colors.onAction : colors.ink }}>
              {label}
            </AppText>
          </Press>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    minHeight: layout.touch,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.full,
  },
});
