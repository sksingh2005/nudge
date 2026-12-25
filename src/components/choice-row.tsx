import type { Href } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { PressLink } from '@/components/press-link';
import { colors, layout, radius, spacing } from '@/theme';

/** A large row that opens a screen. The companion tone is only for rows where the learner speaks. */
export function ChoiceRow({
  href,
  icon,
  title,
  detail,
  tone = 'plain',
}: {
  href: Href;
  icon: SymbolViewProps['name'];
  title: string;
  detail: string;
  tone?: 'plain' | 'companion';
}) {
  return (
    <PressLink href={href} label={`${title}. ${detail}`} style={[styles.row, styles[tone]]}>
      <View style={[styles.icon, tone === 'companion' && styles.mic]}>
        <SymbolView
          name={icon}
          size={32}
          tintColor={tone === 'companion' ? colors.ink : colors.action}
        />
      </View>
      <View style={styles.words}>
        <AppText variant="control">{title}</AppText>
        <AppText variant="small">{detail}</AppText>
      </View>
    </PressLink>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    minHeight: layout.touch,
    padding: spacing.lg,
    borderRadius: radius.card,
    borderCurve: 'continuous',
  },
  plain: { backgroundColor: colors.card },
  companion: { backgroundColor: colors.companionSoft },
  icon: { width: 40, alignItems: 'center' },
  mic: {
    width: layout.mic,
    height: layout.mic,
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.companion,
  },
  words: { flex: 1 },
});
