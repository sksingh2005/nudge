import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { PressLink } from '@/components/press-link';
import { useStrings } from '@/i18n/language';
import { colors, layout, radius, spacing } from '@/theme';

/**
 * The companion's place at the bottom of the screen, where the learner can ask
 * for a task that is not listed.
 */
export function CompanionStrip() {
  const insets = useSafeAreaInsets();
  const t = useStrings();
  return (
    <PressLink
      haptic
      href="/practice/new"
      label={`${t.askTitle} ${t.askDetail}`}
      style={[styles.strip, { paddingBottom: insets.bottom + spacing.sm }]}>
      <View style={styles.row}>
        <View style={styles.words}>
          <AppText variant="lead">{t.askTitle}</AppText>
          <AppText variant="small">{t.askDetail}</AppText>
        </View>
        <View style={styles.mic}>
          <SymbolView
            aria-hidden
            name={{ ios: 'mic', android: 'mic', web: 'mic' }}
            size={layout.icon}
            tintColor={colors.ink}
          />
        </View>
      </View>
    </PressLink>
  );
}

const styles = StyleSheet.create({
  strip: {
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.companionSoft,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  row: {
    width: '100%',
    maxWidth: layout.wideMaxWidth,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  words: { flex: 1 },
  mic: {
    width: layout.mic,
    height: layout.mic,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.companion,
    borderWidth: 1,
    borderColor: colors.ink,
  },
});
