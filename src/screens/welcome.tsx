import Head from 'expo-router/head';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { LanguageList } from '@/components/language-list';
import { Mark } from '@/components/mark';
import { DemoLink } from '@/components/demo-link';
import { NameList } from '@/components/name-list';
import { useLanguage, useStrings } from '@/i18n/language';
import { colors, layout, spacing } from '@/theme';

/** First launch: the language, and then what the companion should call the learner. */
export function Welcome() {
  const insets = useSafeAreaInsets();
  const language = useLanguage();
  const t = useStrings();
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
        <View style={styles.masthead}>
          <Mark size={layout.pictogram} />
          <AppText variant="title">Nudge</AppText>
        </View>
        <DemoLink />
        {language ? (
          <>
            <View>
              <AppText variant="display" accessibilityRole="header">
                {t.nameTitle}
              </AppText>
              <AppText>{t.nameDetail}</AppText>
            </View>
            <NameList />
          </>
        ) : (
          <>
            {/* Nobody has chosen a language yet, so the question is asked in all of them. */}
            <View>
              <AppText variant="display" accessibilityRole="header">
                अपनी भाषा चुनिए
              </AppText>
              <AppText variant="lead">तुमची भाषा निवडा</AppText>
              <AppText variant="lead">Choose your language</AppText>
            </View>
            <LanguageList />
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.card },
  content: { alignItems: 'center', paddingHorizontal: spacing.lg },
  column: { width: '100%', maxWidth: layout.maxWidth, gap: spacing.xl },
  masthead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: 2,
    borderColor: colors.action,
  },
});
