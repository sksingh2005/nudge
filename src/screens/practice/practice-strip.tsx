import { useLargeText } from '@/text-size';
import { localized } from '@/i18n/localize';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CompanionSun } from '@/components/lesson-art';
import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useStrings } from '@/i18n/language';
import { motion } from '@/motion';
import { VoiceLevel } from '@/screens/practice/ask-controls';
import { usePractice } from '@/screens/practice/provider';
import { SayAgain } from '@/screens/practice/say-again';
import { colors, layout, radius, spacing, type as typography } from '@/theme';

/** The companion, in writing and aloud, and the microphone to ask it something. */
export function PracticeStrip({ besideLesson }: { besideLesson: boolean }) {
  const insets = useSafeAreaInsets();
  const { height, fontScale } = useWindowDimensions();
  const enlarged = useLargeText();
  const largeText = enlarged || fontScale >= 1.5;
  const reducedMotion = useReducedMotion();
  const t = useStrings();
  const { attempt, language, session, support, paying, phase, mode, partial, line, longest, dictating, sayAgain, askHint, toggle, interrupt, finish, activity } = usePractice();
  const hintLabel = localized({ hi: 'अब क्या?', mr: 'पुढे काय?', en: 'Hint' })[language];
  const listening = phase === 'listening';
  const micLabel = mode === 'independent' ? t.resumeHelp : mode === 'on' ? t.stopMic : t.unmute;
  const canInterrupt = phase === 'speaking' || phase === 'preparing' || phase === 'thinking';
  const step = attempt.recipe.steps.find(({ id }) => id === session.screen);
  const travel = (attempt.recipe.id === 'train' || attempt.recipe.id === 'bus') &&
    step?.kind !== 'pin' && step?.kind !== 'confirm' && !paying;
  const field = step && 'field' in step ? step.field : undefined;
  const isRight =
    phase === 'idle' && mode !== 'blocked' &&
    !line &&
    field !== undefined &&
    field in attempt.wants &&
    session.choices[field] === attempt.wants[field];

  function words() {
    if (session.screen === 'goal') return support === 3 ? t.tryAlone : t.micReason;
    if (paying) return t.quiet;
    if (phase === 'opening') return t.micOpening;
    if (phase === 'thinking') return t.thinking;
    if (listening && partial) return partial;
    if (dictating) return t.listening;
    if (line) return line.text;
    if (step?.kind === 'pin') return t.neverReal;
    if (mode === 'blocked') return attempt.recipe.id === 'maps' ? attempt.recipe.goal.short[language] : t.micBlocked;
    if (mode === 'independent') return t.tryAlone;
    if (listening) return t.listening;
    return isRight ? t.right : t.ask;
  }

  const text = words();
  const [expandedText, setExpandedText] = useState<string>();
  const [contentHeight, setContentHeight] = useState(0);
  const compact = Boolean(line && !paying && step?.kind !== 'pin' && session.screen !== 'goal');
  const question = phase !== 'thinking' && !partial && text === line?.text ? line.heard : undefined;
  const showMicNotice = compact && mode === 'blocked' && phase === 'idle' &&
    !session.events.length && !line?.correction && attempt.recipe.id !== 'maps';
  const reserveSpace = line && text === line.text && longest !== text && !question && !showMicNotice;
  const preview = Math.ceil(2 * (enlarged ? Math.round(typography.body.lineHeight * layout.readingScale) : typography.body.lineHeight) * Math.min(fontScale, layout.pinnedTextScale));
  const expandable = compact && (Boolean(question) || contentHeight > preview + 1);
  const expanded = expandable && expandedText === text;
  const captionHeight = compact
    ? expanded ? Math.max(preview, height * 0.32) : preview
    : besideLesson && step?.kind === 'pin' ? height * 0.6
    : height * (largeText || step?.kind === 'pin' ? 0.16 : 0.22);
  const controls = !dictating && !paying && session.screen !== 'goal' && step?.kind !== 'pin' && (
    <>
      <View style={[styles.row, styles.controls]}>
        {sayAgain && <SayAgain small onPress={sayAgain} />}
        {askHint && !canInterrupt && !listening && (
          <Press testID="companion-hint" label={hintLabel} onPress={askHint} style={[styles.control, styles.hint]}>
            <AppText variant="control" maxFontSizeMultiplier={layout.pinnedTextScale}>{hintLabel}</AppText>
          </Press>
        )}
        {canInterrupt ? (
          <Press testID="companion-interrupt" label={t.speakNow} onPress={interrupt} style={[styles.control, styles.interrupt]}>
            <AppText variant="control" maxFontSizeMultiplier={layout.pinnedTextScale}>{t.speakNow}</AppText>
          </Press>
        ) : listening ? (
          <View style={styles.status} accessibilityLiveRegion="polite">
            {!largeText && <VoiceLevel />}
            {line && (
              <AppText variant="small" maxFontSizeMultiplier={layout.pinnedTextScale} style={styles.words}>
                {t.listening}
              </AppText>
            )}
          </View>
        ) : !askHint && <View />}
        {listening && !largeText && (
          <Press label={t.done} onPress={finish} style={styles.control}>
            <AppText variant="small">{t.done}</AppText>
          </Press>
        )}
        <Press label={micLabel} onPress={toggle} style={[styles.control, styles.mic]}>
          <AppText variant="control" maxFontSizeMultiplier={layout.pinnedTextScale} style={styles.micLabel}>
            {micLabel}
          </AppText>
        </Press>
      </View>
    </>
  );

  return (
    <View onPointerDown={activity} onTouchStart={activity} style={[styles.strip, travel && { backgroundColor: colors.tool }, { paddingBottom: Math.max(insets.bottom, spacing.xs) }]}>
      <View style={[styles.column, styles.row]}>
        {travel && !largeText && <CompanionSun size={layout.pictogram} />}
        {/* With very large text the words scroll, so that the ringed control stays in view. */}
        {!paying && step?.kind === 'pin' && sayAgain && <SayAgain small onPress={sayAgain} />}
        <ScrollView
          key={showMicNotice ? t.micBlocked + text : text}
          aria-live={listening && partial ? 'off' : 'polite'}
          onContentSizeChange={(_, measured) => setContentHeight(measured)}
          onScroll={activity}
          style={[styles.scroll, { maxHeight: captionHeight }]}
          alwaysBounceVertical={false}>
          {reserveSpace && (
            <AppText
              variant={compact ? 'body' : 'caption'}
              maxFontSizeMultiplier={layout.pinnedTextScale}
              style={styles.room}
              aria-hidden
              importantForAccessibility="no-hide-descendants">
              {longest}
            </AppText>
          )}
          <Animated.View
            key={text}
            style={[reserveSpace && styles.over, {
              animationName: { from: { opacity: 0, transform: [{ translateY: reducedMotion ? 0 : 8 }] } },
              animationDuration: motion.strip,
              animationTimingFunction: motion.easeOut,
              // A quick answer comes without a flash of "one moment" first.
              animationDelay: phase === 'thinking' ? motion.thinkingDelay : 0,
              animationFillMode: 'backwards',
            }]}>
            {showMicNotice && (
              <AppText variant="small" maxFontSizeMultiplier={layout.pinnedTextScale}>{t.micBlocked}</AppText>
            )}
            {question && (
              <AppText variant="small" numberOfLines={compact && !expanded ? 1 : undefined}
                maxFontSizeMultiplier={layout.pinnedTextScale}>
                {t.youAsked} {question}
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
              <AppText
                variant={line && !compact ? 'caption' : 'body'}
                maxFontSizeMultiplier={layout.pinnedTextScale}
                style={styles.words}>
                {text}
              </AppText>
            </View>
          </Animated.View>
        </ScrollView>
        {compact && (
          <View style={styles.control}>
            {expandable && (
              <Press
                label={expanded ? t.collapseGuidance : t.expandGuidance}
                accessibilityState={{ expanded }}
                onPress={() => setExpandedText(expanded ? undefined : text)}
                style={styles.control}>
                <SymbolView
                  name={expanded
                    ? { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }
                    : { ios: 'chevron.up', android: 'expand_less', web: 'expand_less' }}
                  size={layout.icon}
                  tintColor={colors.ink}
                />
              </Press>
            )}
          </View>
        )}
      </View>
      {controls && (largeText ? (
        <ScrollView
          alwaysBounceVertical={false}
          onScroll={activity}
          style={[styles.column, { maxHeight: Math.max(layout.touch, height * 0.17 - insets.bottom) }]}>
          {controls}
        </ScrollView>
      ) : (
        <View style={styles.column}>{controls}</View>
      ))}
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
  hint: { flexShrink: 1, borderWidth: 1, borderColor: colors.line, borderRadius: radius.control, paddingHorizontal: spacing.sm },
  mic: {
    backgroundColor: colors.companion,
    borderRadius: radius.control,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.ink,
    paddingHorizontal: spacing.sm,
    maxWidth: '50%',
  },
  micLabel: { maxWidth: '100%', textAlign: 'center' },
});
