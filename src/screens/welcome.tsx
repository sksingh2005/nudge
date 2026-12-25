import Head from 'expo-router/head';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { LanguageList } from '@/components/language-list';
import { Mark } from '@/components/mark';
import { colors, layout, spacing } from '@/theme';

/** First launch. Nobody has chosen a language yet, so the question is asked in all of them. */
export function Welcome() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.xxl, paddingBottom: insets.bottom + spacing.xl },
      ]}>
      <Head>
        <title>Nudge</title>
      </Head>
      <View style={styles.column}>
        <Mark size={72} />
        <View>
          <AppText variant="display" accessibilityRole="header">
            अपनी भाषा चुनिए
          </AppText>
          <AppText variant="lead">तुमची भाषा निवडा</AppText>
          <AppText variant="lead">Choose your language</AppText>
        </View>
        <LanguageList />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  content: { alignItems: 'center', paddingHorizontal: spacing.lg },
  column: { width: '100%', maxWidth: layout.maxWidth, gap: spacing.xl },
});
