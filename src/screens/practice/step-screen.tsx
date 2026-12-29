import { useLargeText } from '@/text-size';
import Head from 'expo-router/head';
import { SymbolView } from 'expo-symbols';
import type { PropsWithChildren, ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { AccentContext } from '@/components/accent';
import { AppText } from '@/components/app-text';
import { PointContext, RevealContext, useReveal } from '@/components/highlight';
import { Press } from '@/components/press';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useStrings } from '@/i18n/language';
import { motion } from '@/motion';
import { words } from '@/recipe/pay-home';
import { useArrive, usePractice, usePracticeNav } from '@/screens/practice/provider';
import { payTheme, colors, layout, radius, spacing } from '@/theme';

export { Highlight } from '@/components/highlight';

/** One screen of a practice app: its own title bar, content that scrolls, and a bar with its button. */
export function StepScreen({
  id,
  title,
  subtitle,
  canGoBack = true,
  header,
  sheetBackdrop,
  footer,
  tabs,
  footerShown = true,
  whatIf = false,
  children,
}: PropsWithChildren<{
  id: string;
  title: string;
  subtitle?: string;
  canGoBack?: boolean;
  /** Takes the place of the title bar, such as the search bar of a payment app. */
  header?: ReactNode;
  /** A non-interactive preview behind a choice sheet, inside the practice bars. */
  sheetBackdrop?: ReactNode;
  /** The bar at the bottom of an app's home page. */
  tabs?: ReactNode;
  footer?: ReactNode;
  /** The bar rises when this turns true. Its space is kept, so nothing under a finger moves. */
  footerShown?: boolean;
  /** Turns the whole screen indigo, which says that this did not happen. */
  whatIf?: boolean;
}>) {
  useArrive(id);
  const t = useStrings();
  const { attempt, activity, wake, session, line, language, support, changeSupport, paying } = usePractice();
  const more = words('ज़्यादा मदद करें', 'जास्त मदत करा', 'Help me more')[language];
  const less = words('कम मदद करें', 'कमी मदत करा', 'Help me less')[language];
  const kind = attempt.recipe.steps.find(step => step.id === id)?.kind;
  const upi = attempt.recipe.picture === 'upi' || kind === 'confirm' || kind === 'pin';
  const travel = !upi && !whatIf && (attempt.recipe.id === 'bus' || attempt.recipe.id === 'train' || attempt.recipe.picture === 'cab');
  const food = attempt.recipe.picture === 'food' && !upi && !whatIf;
  const shopping = attempt.recipe.picture === 'shopping' && !upi && !whatIf;
  const accent = upi ? colors.pay : food ? colors.food : shopping ? colors.shopAction
    : attempt.recipe.picture === 'cab' ? colors.cab : attempt.recipe.id === 'bus' ? colors.bus
    : attempt.recipe.id === 'train' ? colors.rail : attempt.recipe.id === 'doctor' ? colors.clinic
    : attempt.recipe.id === 'gas' ? colors.gas : colors.action;
  const barColor = !whatIf && (travel || shopping || (!upi && ['gas', 'doctor'].includes(attempt.recipe.id))
    || (upi && attempt.recipe.id === 'shopping')) ? accent : undefined;
  const { back } = usePracticeNav();
  const { height, fontScale } = useWindowDimensions();
  const largeText = useLargeText() || fontScale >= 1.5;
  const reducedMotion = useReducedMotion();
  const { scroll, content, onLayout, onScroll, reveal } = useReveal();
  // Only the page in view is being talked about, and one below it may have the same parts.
  const point = session.screen === id ? line?.point : undefined;

  const titleText = (
    <>
      <AppText
        variant="lead"
        accessibilityRole="header"
        maxFontSizeMultiplier={layout.pinnedTextScale}
        style={(whatIf || barColor) && styles.onWhatIf}>
        {title}
      </AppText>
      {subtitle && <AppText variant="small" style={barColor && styles.onWhatIf} maxFontSizeMultiplier={layout.pinnedTextScale}>{subtitle}</AppText>}
    </>
  );
  const titlePadding = [styles.titlePadding, !canGoBack && styles.titlesAlone];

  // On short checkout screens, fixed bars can leave no room for the item or PIN warning.
  const scrollBars = (upi || attempt.recipe.id === 'shopping' || attempt.recipe.picture === 'food')
    && height < (upi && (kind === 'pin' || kind === 'recipient' || kind === 'amount') ? 670 : layout.shortCheckoutHeight);
  const titleBar = header ? <View style={shopping || food ? styles.shopHeader : styles.ownHeader}>{header}</View> : (
    <View style={[styles.header, barColor && { backgroundColor: barColor }, whatIf && styles.whatIfRule]}>
      {canGoBack && (
        <Press label={t.back} onPress={back} style={styles.back}>
          <SymbolView
            name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
            size={26}
            tintColor={barColor ? colors.onAction : colors.ink}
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
  );

  return (
    <AccentContext value={accent}>
    <PointContext value={point}>
    <View onPointerDown={wake} onTouchStart={wake} style={[styles.screen, food && styles.food, upi && styles.upi, shopping && styles.shopping, whatIf && styles.whatIf]}>
      <Head>
        <title>{`${title} - Nudge`}</title>
      </Head>
      {!scrollBars && titleBar}

      <View style={styles.scroll}>
      {sheetBackdrop && !scrollBars && <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
        {sheetBackdrop}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} />
      </View>}
      <ScrollView
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        onScroll={(event) => {
          activity();
          onScroll(event);
        }}
        scrollEventThrottle={200}
        style={sheetBackdrop && !scrollBars ? styles.sheet : styles.scroll}
        contentContainerStyle={[
          styles.content,
          (travel || shopping || food) && { paddingVertical: spacing.sm },
          scrollBars && { paddingTop: 0 },
        ]}
        onLayout={onLayout}>
        <View ref={content} collapsable={false} style={[styles.inner, shopping && { gap: spacing.sm }]}>
          {scrollBars && <View style={styles.inlineHeader}>{titleBar}</View>}
          <RevealContext value={reveal}>
            {children}
            {scrollBars && footerShown && footer && (
              <View style={kind === 'pin' && styles.inlinePad}>{footer}</View>
            )}
          </RevealContext>
          {kind && kind !== 'pin' && kind !== 'ticket' && kind !== 'receipt' && !paying && (
            <View style={styles.support}>
              {support > 1 && (
                <Press label={more} style={styles.adjust} onPress={() => changeSupport(support === 3 ? 2 : 1)}>
                  <AppText variant="small" style={styles.adjustText}>{more}</AppText>
                </Press>
              )}
              {support < 3 && (
                <Press label={less} style={styles.adjust} onPress={() => changeSupport(support === 1 ? 2 : 3)}>
                  <AppText variant="small" style={styles.adjustText}>{less}</AppText>
                </Press>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      </View>
      {tabs && <View style={styles.tabs}>{tabs}</View>}
      {!scrollBars && footer && (
        <View style={styles.footerSpace}>
          <Animated.View
            aria-hidden={!footerShown}
            style={[
              styles.footer,
              upi && { backgroundColor: payTheme.bar, borderColor: payTheme.line },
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
    </PointContext>
    </AccentContext>
  );
}

const styles = StyleSheet.create({
  support: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: spacing.lg },
  adjust: { minHeight: layout.touch, justifyContent: 'center' },
  adjustText: { color: colors.action, textDecorationLine: 'underline' },
  screen: { flex: 1, backgroundColor: colors.card },
  /** Keep the payment canvas white, as payment apps do. */
  food: { backgroundColor: '#F6F4F1' },
  sheet: { marginTop: 'auto', flexGrow: 0, flexShrink: 1, backgroundColor: colors.card,
    borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet },
  upi: { backgroundColor: payTheme.page },
  shopping: { backgroundColor: colors.paper },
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
  ownHeader: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.xs },
  inlinePad: { backgroundColor: colors.card, padding: spacing.xs, borderRadius: radius.control },
  inlineHeader: { marginHorizontal: -spacing.lg },
  shopHeader: { backgroundColor: colors.card },
  tabs: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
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
});
