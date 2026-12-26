import Head from 'expo-router/head';
import { SymbolView } from 'expo-symbols';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { CompanionStrip } from '@/components/companion-strip';
import { Mark } from '@/components/mark';
import { PressLink } from '@/components/press-link';
import { useLanguage, useStrings } from '@/i18n/language';
import { languages } from '@/i18n/strings';
import { useSavedName } from '@/learner';
import { TaskRow } from '@/screens/home/task-row';
import { Welcome } from '@/screens/welcome';
import { colors, layout, radius, spacing } from '@/theme';

export function Home() {
  const insets = useSafeAreaInsets();
  const language = useLanguage();
  const t = useStrings();
  const name = useSavedName();

  // The web draws this before it can read the saved choice.
  if (language === undefined || name === undefined) return <View style={styles.page} />;
  if (language === null || name === null) return <Welcome />;

  return (
    <View style={styles.page}>
      <Head>
        <title>Nudge</title>
      </Head>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]}>
        {/* The two halves wrap, so a phone stacks them and a laptop puts them side by side. */}
        <View style={styles.halves}>
          <View style={styles.intro}>
            <View style={styles.top}>
              <View style={styles.brand}>
                <Mark />
                <AppText variant="lead">Nudge</AppText>
              </View>
              <PressLink href="/language" label={t.changeLanguage} style={styles.language}>
                <SymbolView
                  name={{ ios: 'globe', android: 'language', web: 'language' }}
                  size={24}
                  tintColor={colors.action}
                />
                <AppText variant="control" style={styles.languageName}>
                  {languages.find(({ code }) => code === language)?.name}
                </AppText>
              </PressLink>
            </View>
            <View>
              <AppText variant="display" accessibilityRole="header">
                {t.homeTitle}
              </AppText>
              <AppText style={styles.promise}>{t.promise}</AppText>
            </View>
          </View>

          <View style={styles.tasks}>
            <TaskRow
              href="/ticket"
              picture="ticket"
              title={t.ticket}
              detail={t.ticketDetail}
            />
            <TaskRow
              href="/practice/upi"
              picture="upi"
              title={t.upi}
              detail={t.upiDetail}
            />
            <TaskRow
              href="/practice/food"
              picture="food"
              title={t.food}
              detail={t.foodDetail}
            />
          </View>
        </View>
      </ScrollView>
      <CompanionStrip />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  scroll: { flex: 1 },
  content: { alignItems: 'center', paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  halves: {
    width: '100%',
    maxWidth: layout.wideMaxWidth,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    // A share of the width: a small gap on a phone, a larger one on a laptop.
    marginTop: '6%',
    columnGap: spacing.xxl,
    rowGap: spacing.xl,
  },
  intro: { flexGrow: 1, flexShrink: 1, flexBasis: 300, maxWidth: '100%', gap: spacing.lg },
  tasks: { flexGrow: 1, flexShrink: 1, flexBasis: 380, maxWidth: '100%', gap: spacing.md },
  top: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  language: {
    minHeight: layout.touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.control,
    borderCurve: 'continuous',
  },
  languageName: { color: colors.action },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  promise: { color: colors.muted },
});
