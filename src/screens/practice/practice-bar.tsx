import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { homeRoute } from '@/home-route';
import { useStrings } from '@/i18n/language';
import { words as translate } from '@/recipe/pay-home';
import { shop } from '@/recipe/shopping';
import { mapNotice } from '@/recipe/maps';
import { fillGoal } from '@/recipe/describe';
import { usePractice } from '@/screens/practice/provider';
import { payTheme, colors, layout, radius, spacing } from '@/theme';

/** Keep the task visible while the learner makes choices. */
export function PracticeBar() {
  const insets = useSafeAreaInsets();
  const { height, fontScale } = useWindowDimensions();
  const router = useRouter();
  const t = useStrings();
  const { attempt, session, language, inPayApp: upi } = usePractice();
  const compact = ['shopping', 'food', 'train', 'bus', 'cab', 'maps'].includes(attempt.recipe.picture) && !upi;
  const showGoal = !['goal', 'pin', 'ticket'].includes(session.screen) &&
    !(attempt.recipe.id === 'shopping' && ['receipt', 'pay', 'confirm'].includes(session.screen));
  const maps = attempt.recipe.id === 'maps';
  const words = (
    <>
      {maps && (
        <AppText variant="small" maxFontSizeMultiplier={layout.pinnedTextScale}>
          {mapNotice[language]}
        </AppText>
      )}
      {showGoal && (
        <AppText variant={compact ? 'small' : 'control'} maxFontSizeMultiplier={layout.pinnedTextScale}
          style={[compact && styles.shopGoal, upi && { color: payTheme.text }]}>
          {attempt.recipe.id === 'shopping' ? shop.compactGoal[language] : fillGoal(attempt.recipe.goal.short, attempt, language)}
        </AppText>
      )}
    </>
  );
  return (
    <View style={[styles.bar, upi && styles.upiBar, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        {session.screen === 'goal' && !maps ? <AppText variant="small" style={[styles.words, styles.wordsPadding]}>
          {translate('अभ्यास · कोई असली लेनदेन नहीं', 'सराव · खरा व्यवहार होणार नाही', 'Practice · No real transactions')[language]}
        </AppText> : !(showGoal || maps) ? null : fontScale >= 1.5 ? (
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
          {!showGoal && !maps && <AppText variant="small" style={upi && {color: payTheme.text}} maxFontSizeMultiplier={layout.pinnedTextScale}>{t.close}</AppText>}
          <SymbolView
            name={{ ios: 'xmark', android: 'close', web: 'close' }}
            size={26}
            tintColor={upi ? payTheme.text : colors.ink}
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
  upiBar: { backgroundColor: payTheme.bar, borderBottomWidth: 0 },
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
  shopGoal: { color: colors.ink },
  shopWords: { paddingVertical: spacing.xs },
  close: {
    marginLeft: 'auto',
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    minWidth: layout.touch,
    height: layout.touch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
});
