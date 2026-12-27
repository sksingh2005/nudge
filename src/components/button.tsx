import { StyleSheet } from 'react-native';

import { useAccent } from '@/components/accent';
import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { colors, layout, radius, spacing } from '@/theme';

export function Button({
  label,
  testID,
  onPress,
  secondary = false,
  disabled,
}: {
  label: string;
  testID?: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  const accent = useAccent();
  return (
    <Press
      label={label}
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      style={[styles.button, { backgroundColor: accent }, secondary && styles.secondary]}>
      <AppText
        variant="control"
        maxFontSizeMultiplier={layout.pinnedTextScale}
        style={[styles.label, secondary && styles.secondaryLabel]}>
        {label}
      </AppText>
    </Press>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: layout.touch,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.control,
    borderCurve: 'continuous',
  },
  secondary: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card },
  label: { color: colors.onAction, textAlign: 'center' },
  secondaryLabel: { color: colors.ink },
});
