import { Stack, useRouter } from 'expo-router';
import Head from 'expo-router/head';
import { SymbolView } from 'expo-symbols';
import type { PropsWithChildren } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { colors, layout, spacing } from '@/theme';

/**
 * A page with its title and content in one centred column, at phone width on
 * every device. The stack header is off, because on a laptop it would sit at
 * the window edge, away from the column.
 */
export function Screen({
  title,
  back = false,
  children,
}: PropsWithChildren<{ title: string; back?: boolean }>) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <>
      <Stack.Screen options={{ title }} />
      <Head>
        <title>{title === 'Nudge' ? title : `${title} - Nudge`}</title>
      </Head>
      <ScrollView
        style={styles.page}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.sm, paddingBottom: insets.bottom + spacing.xl },
        ]}>
        <View style={styles.column}>
          <View style={styles.header}>
            {back && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="वापस जाइए"
                onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
                style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
                <SymbolView
                  name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
                  size={28}
                  tintColor={colors.ink}
                />
              </Pressable>
            )}
            <AppText variant="control" accessibilityRole="header" style={styles.title}>
              {title}
            </AppText>
          </View>
          {children}
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  content: { alignItems: 'center', paddingHorizontal: spacing.lg },
  column: { width: '100%', maxWidth: layout.maxWidth - 2 * spacing.lg, gap: spacing.xl },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: layout.touch },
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
