import Head from 'expo-router/head';
import { SymbolView } from 'expo-symbols';
import { useCallback, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePrepareWelcome } from '@/audio/use-welcome';
import { safetyTitle } from '@/companion/safety';
import { AppText } from '@/components/app-text';
import { DemoLink } from '@/components/demo-link';
import { CompanionSun, LessonArt, type LessonPicture } from '@/components/lesson-art';
import { Mark } from '@/components/mark';
import { Press } from '@/components/press';
import { PressLink } from '@/components/press-link';
import { useLanguage, useStrings } from '@/i18n/language';
import { languages } from '@/i18n/strings';
import { useName, useSavedName } from '@/learner';
import { Activities } from './activities';
import { words } from '@/recipe/pay-home';
import { useFocusEffect } from 'expo-router';
import { cabTitle } from '@/recipe/cab';
import { Welcome } from '@/screens/welcome';
import { colors, layout, lessonColors, radius, spacing } from '@/theme';
import { ReturnVisit } from './return-visit';
import { VoiceLesson } from './voice-lesson';

export function Home() {
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const [large, setLarge] = useState(false);
  const [all, setAll] = useState(false);
  const browse = () => setAll(true);
  useFocusEffect(useCallback(() => {
    if (!all || process.env.EXPO_OS !== 'android') return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      setAll(false);
      return true;
    });
    return () => back.remove();
  }, [all]));

  const language = useLanguage();
  const t = useStrings();
  const name = useSavedName();
  usePrepareWelcome('upi', language ?? 'hi', useName());

  if (language === undefined || name === undefined) return <View style={styles.page} />;
  if (language === null || name === null) return <Welcome />;

  const list = large || fontScale >= layout.listScale || width < layout.gridMinWidth;
  const columns = list ? 1 : width >= layout.homeWidth ? 3 : 2;
  const lessons = [
    ['ticket', t.ticket, '/ticket', 'sky'],
    ['upi', t.upi, '/upi', 'mint'],
    ['safety', safetyTitle[language], '/safety', 'violet'],
    ['shopping', t.shopOnline, '/practice/shopping', 'peach'],
    ['food', t.food, '/practice/food', 'coral'],
    ['cab', cabTitle[language], '/practice/cab', 'lemon'],
  ] as const satisfies readonly [LessonPicture, string, string, keyof typeof lessonColors][];
  const allLessons = words('सभी अभ्यास', 'सर्व सराव', 'All lessons')[language];
  const back = words('होम पर जाएँ', 'मुख्यपृष्ठावर जा', 'Back to Home')[language];

  return (
    <View style={[styles.page, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Head><title>Nudge</title></Head>
      <ScrollView key={all ? 'all' : 'home'} style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.top}>
          <View style={styles.brand}>
            <Mark size={layout.pictogram} />
            <AppText variant="title">Nudge</AppText>
          </View>
          {!all && <Press label={large ? t.normalText : t.largeText} selected={large}
            onPress={() => setLarge(!large)} style={styles.tool}>
            <AppText variant="control">{large ? 'A−' : 'A+'}</AppText>
          </Press>}
          <PressLink href="/language" label={t.changeLanguage} style={styles.tool}>
            <SymbolView aria-hidden name={{ ios: 'globe', android: 'language', web: 'language' }}
              size={layout.icon} tintColor={colors.action} />
            <AppText variant="control">{languages.find(({ code }) => code === language)?.name}</AppText>
          </PressLink>
        </View>
        {all ? <>
          <Press label={back} onPress={() => setAll(false)} style={styles.more}>
            <AppText variant="lead" style={styles.moreText}>← {back}</AppText>
          </Press>
          <AppText variant="homeTitle" accessibilityRole="header">{allLessons}</AppText>
          <DemoLink />
          <Activities language={language} all />
        </> : <>
        <View style={styles.heading}>
          <AppText variant={large ? 'display' : 'homeTitle'} accessibilityRole="header" style={styles.fill}>
            {t.homeTitle}
          </AppText>
          <CompanionSun />
        </View>
        <ReturnVisit language={language} />
        {Array.from({ length: Math.ceil(lessons.length / columns) }, (_, row) => (
          <View key={row} style={styles.row}>
            {lessons.slice(row * columns, (row + 1) * columns).map(([picture, title, href, tone]) => {
              const [backgroundColor, borderBottomColor] = lessonColors[tone];
              return (
                <PressLink key={picture} href={href} haptic label={title}
                  style={[styles.tile, list && styles.list, { backgroundColor, borderBottomColor }]}>
                  <LessonArt picture={picture} compact={list} />
                  <AppText variant={large ? 'title' : 'lead'} style={list ? styles.listText : styles.label}>
                    {title}
                  </AppText>
                </PressLink>
              );
            })}
          </View>
        ))}
        <Press label={t.moreLessons} onPress={browse} style={styles.more}>
          <AppText variant={large ? 'title' : 'lead'} style={styles.moreText}>{t.moreLessons} →</AppText>
        </Press>
        </>}
      </ScrollView>
      <VoiceLesson onBrowse={browse} language={language} large={large} compact={fontScale >= layout.listScale} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper, alignItems: 'center', paddingHorizontal: spacing.lg },
  scroll: { flex: 1, width: '100%', maxWidth: layout.homeWidth },
  content: { gap: spacing.md, paddingTop: spacing.sm },
  top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginRight: 'auto' },
  tool: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs,
    minWidth: layout.touch, minHeight: layout.touch, paddingHorizontal: spacing.sm,
    borderRadius: radius.card, backgroundColor: colors.tool,
  },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  fill: { flex: 1 },
  row: { flexDirection: 'row', gap: spacing.md },
  tile: {
    flexGrow: 1, flexBasis: 0, alignItems: 'center', justifyContent: 'center',
    padding: spacing.sm, borderRadius: radius.lesson, borderBottomWidth: layout.lessonEdge,
  },
  list: { flexDirection: 'row', gap: spacing.md, justifyContent: 'flex-start' },
  listText: { flex: 1 },
  label: { textAlign: 'center' },
  more: {
    flexDirection: 'row', gap: spacing.sm, minHeight: layout.touch,
    alignItems: 'center', justifyContent: 'center', borderRadius: radius.control,
  },
  moreText: { color: colors.action, flexShrink: 1 },
});
