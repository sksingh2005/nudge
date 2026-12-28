import { Stack, useRouter } from 'expo-router';
import Head from 'expo-router/head';
import { SymbolView } from 'expo-symbols';
import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { RevealContext, useReveal } from '@/components/highlight';
import { homeRoute } from '@/home-route';
import { useStrings } from '@/i18n/language';
import { colors, payTheme, layout, spacing } from '@/theme';

const isWeb = process.env.EXPO_OS === 'web';

/**
 * A page below Home. Android and iOS use their own navigation bar, with its
 * back button and gestures. The web draws the title inside the column, because
 * a bar would sit at the window edge on a laptop, far from the content.
 * The footer stays at the bottom and adds its own safe area.
 */
export function Screen({
  title,
  footer,
  payment = false,
  sky = false,
  identity,
  children,
}: PropsWithChildren<{
  title: string;
  footer?: ReactNode;
  sky?: boolean;
  identity?: ReactNode;
  payment?: boolean;
}>) {
  const insets = useSafeAreaInsets();
  const { scroll, content, onLayout, onScroll, reveal } = useReveal();
  // iOS adds the bottom inset itself.
  const bottom = footer || process.env.EXPO_OS === 'ios' ? 0 : insets.bottom;
  return (
    <>
      <Stack.Screen options={{ title, headerShown: !isWeb, ...(payment ? { headerStyle: { backgroundColor: sky ? payTheme.sky : payTheme.bar }, ...(identity && {headerTitle: () => identity}), headerTintColor: payTheme.text } : {}) }} />
      <Head>
        <title>{`${title} - Nudge`}</title>
      </Head>
      <ScrollView
        ref={scroll}
        onLayout={onLayout}
        onScroll={onScroll}
        scrollEventThrottle={100}
        contentInsetAdjustmentBehavior="automatic"
        style={[styles.page, payment && styles.payment]}
        contentContainerStyle={[styles.content, payment && {paddingTop: 0}, { paddingBottom: spacing.xl + bottom }]}>
        <View ref={content} collapsable={false} style={[styles.column, payment && { gap: sky ? 0 : spacing.md }]}>
          {isWeb && <WebHeader title={title} payment={payment} sky={sky} identity={identity} />}
          <RevealContext value={reveal}>{children}</RevealContext>
        </View>
      </ScrollView>
      {footer}
    </>
  );
}

function WebHeader({ title, payment, sky, identity }: { title: string; payment: boolean; sky: boolean; identity?: ReactNode }) {
  const router = useRouter();
  const t = useStrings();
  return (
    <View style={[styles.header, payment && styles.paymentHeader, sky && {backgroundColor: payTheme.sky}]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.back}
        onPress={() => (router.canGoBack() ? router.back() : router.replace(homeRoute))}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
        <SymbolView name={{ web: 'arrow_back' }} size={28} tintColor={payment ? payTheme.text : colors.ink} />
      </Pressable>
      {identity ?? <AppText variant="lead" accessibilityRole="header" style={[styles.title, payment && { color: payTheme.text }]}>
        {title}
      </AppText>}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.card },
  payment: { backgroundColor: payTheme.page },
  paymentHeader: { borderBottomWidth: 0, backgroundColor: payTheme.bar, marginHorizontal: -spacing.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.xs },
  content: { alignItems: 'center', paddingTop: spacing.sm, paddingHorizontal: spacing.lg },
  column: { width: '100%', maxWidth: layout.maxWidth, gap: spacing.xl },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: layout.touch,
    borderBottomWidth: 2,
    borderColor: colors.action,
  },
  // Pulls the arrow to the column edge while keeping a full-size touch target.
  back: {
    width: layout.touch,
    height: layout.touch,
    marginLeft: -spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  title: { flex: 1 },
});
