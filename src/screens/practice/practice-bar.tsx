import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { homeRoute } from '@/home-route';
import { useStrings } from '@/i18n/language';
import { mapNotice } from '@/recipe/maps';
import { fillGoal } from '@/recipe/describe';
import { usePractice } from '@/screens/practice/provider';
import { colors, layout, radius, spacing } from '@/theme';

/** Always on screen. It says that nothing is real, and keeps the goal in view. */
export function PracticeBar() {
  const insets = useSafeAreaInsets();
  const { height, fontScale } = useWindowDimensions();
  const router = useRouter();
  const t = useStrings();
  const { attempt, session, language, inPayApp: upi } = usePractice();
  const compact = ['shopping', 'food', 'train', 'bus'].includes(attempt.recipe.picture) && !upi;
  const words = (
    <>
      <View style={styles.notice}>
        <SymbolView
          aria-hidden
          name={{ ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' }}
          size={layout.icon}
          tintColor={upi ? colors.pay : colors.action}
        />
        <AppText variant="small" maxFontSizeMultiplier={layout.pinnedTextScale} style={styles.note}>
          {attempt.recipe.id === 'maps' ? mapNotice[language] : t.noRealMoney}
        </AppText>
      </View>
      {/* The goal screen already says all of this in large type. */}
      {session.screen !== 'goal' && session.screen !== 'pin' && session.screen !== 'ticket' && (
        <AppText variant={compact ? 'small' : 'control'} maxFontSizeMultiplier={layout.pinnedTextScale}
          style={[!upi && styles.goal, compact && styles.shopGoal]}>
          {fillGoal(attempt.recipe.goal.short, attempt, language)}
        </AppText>
      )}
    </>
  );
  return (
    <View style={[styles.bar, upi && styles.upiBar, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        {fontScale >= 1.5 ? (
          <ScrollView
            alwaysBounceVertical={false}
            style={[styles.words, { maxHeight: Math.max(layout.touch, height * 0.24 - insets.top) }]}
            contentContainerStyle={[styles.wordsPadding, compact && styles.shopWords]}>
            {words}
          </ScrollView>
        ) : (
          <View style={[styles.words, styles.wordsPadding, upi && styles.upiWords, compact && styles.shopWords]}>{words}</View>
        )}
        <Press label={t.leave} onPress={() => router.dismissTo(attempt.recipe.picture === 'upi' ? '/upi' : homeRoute)} style={styles.close}>
          <SymbolView
            name={{ ios: 'xmark', android: 'close', web: 'close' }}
            size={26}
            tintColor={colors.ink}
          />
        </Press>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    alignItems: 'center',
    backgroundColor: colors.page,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
  upiBar: { backgroundColor: colors.card, borderBottomWidth: 0 },
  /** Payment pages have a keypad, so the bar above it stays low. */
  upiWords: { paddingVertical: spacing.xs / 2 },
  row: {
    width: '100%',
    maxWidth: layout.maxWidth,
    minHeight: layout.touch,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs,
  },
  words: { flex: 1 },
  wordsPadding: { paddingVertical: spacing.sm },
  notice: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  note: { flex: 1, color: colors.ink },
  goal: { marginTop: spacing.xs },
  shopGoal: { color: colors.ink, marginTop: 0 },
  shopWords: { paddingVertical: spacing.xs },
  close: {
    width: layout.touch,
    height: layout.touch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
});
