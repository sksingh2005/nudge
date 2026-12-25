import { SymbolView } from 'expo-symbols';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useVoice } from '@/audio/use-voice';
import { AppText } from '@/components/app-text';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useStrings } from '@/i18n/language';
import { motion } from '@/motion';
import { captionText } from '@/companion/caption-text';
import { usePractice } from '@/screens/practice/provider';
import { SayAgain } from '@/screens/practice/say-again';
import { colors, layout, spacing } from '@/theme';

/** The companion, in writing and aloud. A microphone joins it when it can listen. */
export function PracticeStrip() {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const t = useStrings();
  const { attempt, session, caption, language } = usePractice();
  const sayAgain = useVoice(caption, language, attempt.recipe.id);

  const step = attempt.recipe.steps.find(({ id }) => id === session.screen);
  const field = step && 'field' in step ? step.field : undefined;
  const isRight = field !== undefined && field in attempt.wants && session.choices[field] === attempt.wants[field];

  const words = caption
    ? captionText(caption, attempt, language)
    : isRight
      ? t.right
      : t.quiet;

  return (
    <View style={[styles.strip, { paddingBottom: insets.bottom + spacing.md }]}>
      {/* With very large text the words scroll, so that the ringed control stays in view. */}
      <ScrollView
        aria-live="polite"
        style={[styles.column, { maxHeight: height * 0.28 }]}
        alwaysBounceVertical={false}>
        <Animated.View
          key={words}
          style={[
            styles.row,
            {
              animationName: { from: { opacity: 0, transform: [{ translateY: reducedMotion ? 0 : 8 }] } },
              animationDuration: motion.strip,
              animationTimingFunction: motion.easeOut,
            },
          ]}>
          {!caption && isRight && (
            <SymbolView
              name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
              size={24}
              tintColor={colors.action}
            />
          )}
          <AppText variant={caption ? 'caption' : 'body'} style={styles.words}>
            {words}
          </AppText>
        </Animated.View>
      </ScrollView>
      {sayAgain && (
        <View style={styles.column}>
          <SayAgain onPress={sayAgain} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    alignItems: 'center',
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.companionSoft,
  },
  column: { flexGrow: 0, width: '100%', maxWidth: layout.maxWidth - 2 * spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  words: { flex: 1 },
});
