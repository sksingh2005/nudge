import Head from 'expo-router/head';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { CompanionStrip } from '@/components/companion-strip';
import { Mark } from '@/components/mark';
import { TaskRow } from '@/screens/home/task-row';
import { colors, layout, spacing } from '@/theme';

export function Home() {
  const insets = useSafeAreaInsets();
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
            <View style={styles.brand}>
              <Mark />
              <AppText variant="lead">Nudge</AppText>
            </View>
            <View>
              <AppText variant="display" accessibilityRole="header">
                आज क्या practice करें?
              </AppText>
              <AppText style={styles.promise}>यहाँ असली पैसे नहीं लगते। आराम से सीखिए।</AppText>
            </View>
          </View>

          <View style={styles.tasks}>
            <TaskRow
              href="/ticket"
              picture="ticket"
              title="Ticket book करना"
              detail="Bus या train"
            />
            <TaskRow
              href="/practice/upi"
              picture="upi"
              title="UPI से पैसे भेजना"
              detail="दुकान पर payment करना"
            />
            <TaskRow
              href="/practice/food"
              picture="food"
              title="खाना order करना"
              detail="घर पर खाना मँगवाना"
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
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  promise: { color: colors.muted },
});
