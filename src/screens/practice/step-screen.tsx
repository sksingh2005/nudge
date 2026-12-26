import Head from 'expo-router/head';
import { SymbolView } from 'expo-symbols';
import {
  createContext,
  use,
  useEffect,
  useRef,
  type ComponentRef,
  type PropsWithChildren,
  type ReactNode,
} from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useStrings } from '@/i18n/language';
import { motion } from '@/motion';
import { useArrive, usePractice, usePracticeNav } from '@/screens/practice/provider';
import { colors, layout, radius, spacing } from '@/theme';

type ViewRef = ComponentRef<typeof View>;

const RevealContext = createContext<(target: ViewRef | null) => void>(() => {});

/** One screen of a practice app: its own title bar, content that scrolls, and a bar with its button. */
export function StepScreen({
  id,
  title,
  subtitle,
  canGoBack = true,
  footer,
  footerShown = true,
  whatIf = false,
  children,
}: PropsWithChildren<{
  id: string;
  title: string;
  subtitle?: string;
  canGoBack?: boolean;
  footer?: ReactNode;
  /** The bar rises when this turns true. Its space is kept, so nothing under a finger moves. */
  footerShown?: boolean;
  /** Turns the whole screen indigo, which says that this did not happen. */
  whatIf?: boolean;
}>) {
  useArrive(id);
  const t = useStrings();
  const { activity, wake } = usePractice();
  const { back } = usePracticeNav();
  const { height, fontScale } = useWindowDimensions();
  const largeText = fontScale >= 1.5;
  const reducedMotion = useReducedMotion();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const content = useRef<ViewRef>(null);
  const viewHeight = useRef(0);

  function reveal(target: ViewRef | null) {
    if (!target || !content.current) return;
    target.measureLayout(content.current, (_x, y, _width, height) => {
      const centred = y - (viewHeight.current - height) / 2;
      scroll.current?.scrollTo({ y: Math.max(0, centred), animated: !reducedMotion });
    });
  }

  const titleText = (
    <>
      <AppText
        variant="lead"
        accessibilityRole="header"
        maxFontSizeMultiplier={layout.pinnedTextScale}
        style={whatIf && styles.onWhatIf}>
        {title}
      </AppText>
      {subtitle && <AppText variant="small" maxFontSizeMultiplier={layout.pinnedTextScale}>{subtitle}</AppText>}
    </>
  );
  const titlePadding = [styles.titlePadding, !canGoBack && styles.titlesAlone];

  return (
    <View onPointerDown={wake} onTouchStart={wake} style={[styles.screen, whatIf && styles.whatIf]}>
      <Head>
        <title>{`${title} - Nudge`}</title>
      </Head>
      <View style={[styles.header, whatIf && styles.whatIfRule]}>
        {canGoBack && (
          <Press label={t.back} onPress={back} style={styles.back}>
            <SymbolView
              name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
              size={26}
              tintColor={colors.ink}
            />
          </Press>
        )}
        {largeText ? (
          <ScrollView
            alwaysBounceVertical={false}
            style={[styles.titles, { maxHeight: height * 0.14 }]}
            contentContainerStyle={titlePadding}>
            {titleText}
          </ScrollView>
        ) : (
          <View style={[styles.titles, titlePadding]}>{titleText}</View>
        )}
      </View>

      <ScrollView
        ref={scroll}
        onScroll={activity}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={200}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        onLayout={({ nativeEvent }) => {
          viewHeight.current = nativeEvent.layout.height;
        }}>
        <View ref={content} collapsable={false} style={styles.inner}>
          <RevealContext value={reveal}>{children}</RevealContext>
        </View>
      </ScrollView>

      {footer && (
        <View style={styles.footerSpace}>
          <Animated.View
            aria-hidden={!footerShown}
            style={[
              styles.footer,
              {
                pointerEvents: footerShown ? 'auto' : 'none',
                opacity: footerShown || !reducedMotion ? 1 : 0,
                transform: [{ translateY: footerShown || reducedMotion ? '0%' : '100%' }],
                transitionProperty: ['transform', 'opacity'],
                transitionDuration: motion.bar,
                transitionTimingFunction: motion.easeOut,
              },
            ]}>
            {/* Hidden as well as moved away, so that a keyboard cannot reach it. */}
            <View style={!footerShown && styles.unreachable}>
              {largeText ? (
                <ScrollView
                  alwaysBounceVertical={false}
                  keyboardShouldPersistTaps="handled"
                  style={{ maxHeight: Math.max(layout.touch, height * 0.25 - 2 * spacing.md) }}>
                  {footer}
                </ScrollView>
              ) : footer}
            </View>
          </Animated.View>
        </View>
      )}
    </View>
  );
}

/** Rings the one control that the companion points to, and scrolls it into view. */
export function Highlight({
  on,
  style,
  children,
}: PropsWithChildren<{ on: boolean; style?: StyleProp<ViewStyle> }>) {
  const reveal = use(RevealContext);
  const reducedMotion = useReducedMotion();
  const target = useRef<ViewRef>(null);

  useEffect(() => {
    if (!on) return;
    // By then the companion's words have taken their space.
    const timer = setTimeout(() => reveal(target.current), motion.strip);
    return () => clearTimeout(timer);
    // reveal is new on every render, and scrolling again would fight the learner's finger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on]);

  return (
    <View ref={target} collapsable={false} style={style}>
      {children}
      {on && (
        <Animated.View
          style={[
            styles.ring,
            {
              animationName: reducedMotion
                ? { from: { opacity: 0 } }
                : { '50%': { transform: [{ scale: 1.12 }] } },
              animationDuration: motion.ring,
              animationIterationCount: reducedMotion ? 1 : 2,
              animationTimingFunction: 'ease-in-out',
            },
          ]}>
          <View style={styles.ringInner} />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.card },
  whatIf: { backgroundColor: colors.whatIf },
  onWhatIf: { color: colors.onWhatIf },
  header: {
    minHeight: layout.touch,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.actionSoft,
  },
  whatIfRule: { borderColor: colors.whatIfSoft },
  back: {
    width: layout.touch,
    height: layout.touch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  titles: { flex: 1 },
  titlePadding: { paddingVertical: spacing.xs },
  titlesAlone: { paddingLeft: spacing.lg },
  scroll: { flex: 1 },
  content: { flexGrow: 1, padding: spacing.lg },
  inner: { flexGrow: 1, gap: spacing.md },
  footerSpace: { overflow: 'hidden' },
  footer: {
    padding: spacing.md,
    paddingHorizontal: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.actionSoft,
    backgroundColor: colors.card,
  },
  unreachable: { visibility: 'hidden' } as ViewStyle,
  ring: {
    position: 'absolute',
    inset: -3,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: radius.card + 3,
    pointerEvents: 'none',
  },
  ringInner: {
    flex: 1,
    borderWidth: 4,
    borderColor: colors.companion,
    borderRadius: radius.card + 1,
  },
});
