import { VoiceLesson } from './voice-lesson';
import { ReturnVisit } from './return-visit';
import Head from 'expo-router/head';
import { SymbolView } from 'expo-symbols';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePrepareWelcome } from '@/audio/use-welcome';
import { AppText } from '@/components/app-text';
import { safetyTitle } from '@/companion/safety';
import { words } from '@/recipe/pay-home';
import { CompanionStrip } from '@/components/companion-strip';
import { Mark } from '@/components/mark';
import { DemoLink } from '@/components/demo-link';
import { PressLink } from '@/components/press-link';
import { serviceList } from '@/components/service-list';
import { TaskRow } from '@/components/task-row';
import { useLanguage, useStrings } from '@/i18n/language';
import { languages } from '@/i18n/strings';
import { useName, useSavedName } from '@/learner';
import { appointment, doctorTitle, gas, gasTitle } from '@/recipe/bookings';
import { mapDetail, mapName } from '@/recipe/maps';
import { cab, cabTitle } from '@/recipe/cab';
import { shop } from '@/recipe/shopping';
import { Welcome } from '@/screens/welcome';
import { colors, layout, radius, spacing } from '@/theme';

export function Home() {
  const insets = useSafeAreaInsets();
  const language = useLanguage();
  const t = useStrings();
  const name = useSavedName();
  usePrepareWelcome('upi', language ?? 'hi', useName());

  // The web draws this before it can read the saved choice.
  if (language === undefined || name === undefined) return <View style={styles.page} />;
  if (language === null || name === null) return <Welcome />;

  return (
    <View style={styles.page}>
      <Head>
        <title>Nudge</title>
      </Head>
      <View style={[styles.masthead, { paddingTop: insets.top }]}>
        <View style={styles.top}>
          <View style={styles.brand}>
            <Mark size={layout.pictogram} />
            <AppText variant="title">Nudge</AppText>
          </View>
          <PressLink href="/language" label={t.changeLanguage} style={styles.language}>
            <SymbolView
              aria-hidden
              name={{ ios: 'globe', android: 'language', web: 'language' }}
              size={layout.icon}
              tintColor={colors.action}
            />
            <AppText variant="control" style={styles.languageName}>
              {languages.find(({ code }) => code === language)?.name}
            </AppText>
          </PressLink>
        </View>
      </View>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}>
        <View style={styles.halves}>
          <View style={styles.intro}>
            <AppText variant="display" accessibilityRole="header">
              {t.homeTitle}
            </AppText>
            <AppText variant="small" style={styles.promise}>{t.promise}</AppText>
            <DemoLink />
            <ReturnVisit language={language} />
          </View>

          <VoiceLesson language={language} />
          <View style={[styles.tasks, serviceList.group]}>
            <TaskRow
              href="/ticket"
              picture="ticket"
              title={t.ticket}
              detail={t.ticketDetail}
            />
            <TaskRow
              href="/upi"
              picture="upi"
              title={t.upi}
              detail={t.upiDetail}
            />
            <TaskRow href="/safety" picture="safety" title={safetyTitle[language]}
              detail={words('फ़ोन, मैसेज और रिफ़ंड', 'फोन, मेसेज आणि परतावा', 'Calls, messages & refunds')[language]} />
            <TaskRow
              href="/practice/shopping"
              picture="shopping"
              title={shop.lesson[language]}
              detail={shop.lessonDetail[language]}
            />
            <TaskRow
              href="/practice/food"
              picture="food"
              title={t.food}
              detail={t.foodDetail}
            />
            <TaskRow href="/practice/maps" picture="maps" title={mapName[language]} detail={mapDetail[language]} />
            <TaskRow href="/practice/cab" picture="cab" title={cabTitle[language]} detail={cab.goal.short[language]} />
            <TaskRow href="/practice/doctor" picture="doctor" title={doctorTitle[language]} detail={appointment.goal.short[language]} />
            <TaskRow href="/practice/gas" picture="gas" title={gasTitle[language]} detail={gas.goal.short[language]} />
            <TaskRow href="/practice/food-upi" picture="food" title={t.food + ' · UPI'} detail={shop.online[language]} />
          </View>
        </View>
      </ScrollView>
      <CompanionStrip />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.card },
  scroll: { flex: 1 },
  masthead: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 2,
    borderColor: colors.action,
  },
  content: { alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.xl },
  halves: {
    width: '100%',
    maxWidth: layout.wideMaxWidth,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    columnGap: spacing.xxl,
    rowGap: spacing.xl,
  },
  intro: { flexGrow: 1, flexShrink: 1, flexBasis: 300, maxWidth: '100%', gap: spacing.sm },
  tasks: { flexGrow: 1, flexShrink: 1, flexBasis: 380, maxWidth: '100%' },
  top: {
    width: '100%',
    maxWidth: layout.wideMaxWidth,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  language: {
    minHeight: layout.touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.control,
    borderCurve: 'continuous',
  },
  languageName: { color: colors.action },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  promise: { borderLeftWidth: 3, borderColor: colors.action, paddingLeft: spacing.sm },
});
