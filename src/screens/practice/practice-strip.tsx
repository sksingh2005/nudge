import { SymbolView } from 'expo-symbols';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useStrings } from '@/i18n/language';
import { motion } from '@/motion';
import { VoiceLevel } from '@/screens/practice/ask-controls';
import { usePractice } from '@/screens/practice/provider';
import { SayAgain } from '@/screens/practice/say-again';
import { colors, layout, radius, spacing } from '@/theme';

/** The companion, in writing and aloud, and the microphone to ask it something. */
export function PracticeStrip() {
  const insets = useSafeAreaInsets();
  const { height, fontScale } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const t = useStrings();
  const { attempt, session, paying, phase, mode, line, longest, sayAgain, toggle, interrupt, finish, activity } = usePractice();
  const listening = phase === 'listening';
  const canInterrupt = phase === 'speaking' || phase === 'preparing' || phase === 'thinking';
  const step = attempt.recipe.steps.find(({ id }) => id === session.screen);
  const field = step && 'field' in step ? step.field : undefined;
  const isRight =
    phase === 'idle' &&
    !line &&
    field !== undefined &&
    field in attempt.wants &&
    session.choices[field] === attempt.wants[field];

  function words() {
    if (session.screen === 'goal') return t.micReason;
    if (paying) return t.quiet;
    if (phase === 'opening') return t.micOpening;
    if (phase === 'thinking') return t.thinking;
    if (line) return line.text;
    if (mode === 'blocked') return t.micBlocked;
    if (listening) return t.listening;
    return isRight ? t.right : t.ask;
  }

  const text = words();

  return (
    <View onPointerDown={activity} onTouchStart={activity} style={[styles.strip, { paddingBottom: insets.bottom + spacing.md }]}>
      <View style={[styles.column, styles.row]}>
        {/* With very large text the words scroll, so that the ringed control stays in view. */}
        <ScrollView
          aria-live="polite"
          onScroll={activity}
          style={[styles.scroll, { maxHeight: height * 0.22 }]}
          alwaysBounceVertical={false}>
          {line && text === line.text && longest !== text && (
            <AppText variant="caption" style={styles.room} aria-hidden importantForAccessibility="no-hide-descendants">
              {longest}
            </AppText>
          )}
          <Animated.View
            key={text}
            style={[line && text === line.text && longest !== text && styles.over, {
              animationName: { from: { opacity: 0, transform: [{ translateY: reducedMotion ? 0 : 8 }] } },
              animationDuration: motion.strip,
              animationTimingFunction: motion.easeOut,
              // A quick answer comes without a flash of "one moment" first.
              animationDelay: phase === 'thinking' ? motion.thinkingDelay : 0,
              animationFillMode: 'backwards',
            }]}>
            {line?.heard && phase !== 'thinking' && (
              <AppText variant="small">
                {t.youAsked} {line.heard}
              </AppText>
            )}
            <View style={styles.row}>
              {isRight && (
                <SymbolView
                  name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
                  size={24}
                  tintColor={colors.action}
                />
              )}
              <AppText variant={line ? 'caption' : 'body'} style={styles.words}>
                {text}
              </AppText>
            </View>
            {mode === 'blocked' && line && phase === 'idle' && <AppText variant="small">{t.micBlocked}</AppText>}
          </Animated.View>
        </ScrollView>
      </View>
      {!paying && session.screen !== 'goal' && (
        <View style={styles.column}>
          {sayAgain && <SayAgain onPress={sayAgain} />}
          <View style={[styles.row, styles.controls]}>
            {canInterrupt ? (
              <Press testID="companion-interrupt" label={t.speakNow} onPress={interrupt} style={[styles.control, styles.interrupt]}>
                <AppText variant="control">{t.speakNow}</AppText>
              </Press>
            ) : listening ? (
              <View style={styles.status} accessibilityLiveRegion="polite">
                {fontScale < 1.5 && <VoiceLevel />}
                {line && <AppText variant="small" style={styles.words}>{t.listening}</AppText>}
              </View>
            ) : <View />}
            {phase === 'listening' && fontScale < 1.5 && (
              <Press label={t.done} onPress={finish} style={styles.control}>
                <AppText variant="small">{t.done}</AppText>
              </Press>
            )}
            <Press label={mode === 'on' ? t.stopMic : t.unmute} onPress={toggle} style={[styles.control, styles.mic]}>
              <AppText variant="control" style={styles.micLabel}>{mode === 'on' ? t.stopMic : t.unmute}</AppText>
            </Press>
          </View>
        </View>
      )}
    </View>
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
  column: { width: '100%', maxWidth: layout.maxWidth - 2 * spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  scroll: { flex: 1, flexGrow: 1 },
  words: { flex: 1 },
  room: { opacity: 0 },
  over: { position: 'absolute', top: 0, left: 0, right: 0 },
  controls: { justifyContent: 'space-between' },
  status: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  control: { minHeight: layout.touch, minWidth: layout.touch, alignItems: 'center', justifyContent: 'center' },
  interrupt: { flex: 1 },
  mic: {
    backgroundColor: colors.companion,
    borderRadius: radius.control,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.ink,
    paddingHorizontal: spacing.sm,
    maxWidth: '42%',
  },
  micLabel: { textAlign: 'center' },
});
