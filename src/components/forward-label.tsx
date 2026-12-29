import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { colors, layout, spacing } from '@/theme';

export function ForwardIcon() {
  return (
    <SymbolView aria-hidden name={{ ios: 'chevron.right', android: 'arrow_forward', web: 'arrow_forward' }}
      size={layout.icon} tintColor={colors.action} />
  );
}

export function ForwardLabel({ children, variant = 'lead' }: { children: string; variant?: 'lead' | 'control' }) {
  if (process.env.EXPO_OS === 'web') {
    return <AppText variant={variant} style={styles.text}>{children} →</AppText>;
  }
  return (
    <View style={styles.row}>
      <AppText variant={variant} style={styles.text}>{children}</AppText>
      <ForwardIcon />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexShrink: 1, justifyContent: 'space-between' },
  text: { flexShrink: 1, color: colors.action },
});
