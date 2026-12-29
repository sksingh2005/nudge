import { isWeb } from '@/home-route';
import { ForwardLabel } from '@/components/forward-label';
import { names } from '@/companion/address';
import { useLargeText, setLarge } from '@/text-size';
import { journey } from '@/i18n/journey';
import { LearningPath, TapPractice } from './journey';
import Head from 'expo-router/head';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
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
import { Redirect, Stack, useRouter } from 'expo-router';
import { cabTitle } from '@/recipe/cab';
import { Welcome } from '@/screens/welcome';
import { colors, layout, lessonColors, radius, spacing } from '@/theme';
import { NextLesson, ReturnVisit } from './return-visit';
import { VoiceLesson } from './voice-lesson';

const routes = { all: '/lessons', path: '/learning-path', basics: '/tap-practice' } as const;
type Section = keyof typeof routes;

export function Home() {
  return <HomeScreen />;
}

export function HomeSection({ section }: { section: Section }) {
  return isWeb ? <Redirect href="/home" /> : <HomeScreen section={section} />;
}

function HomeScreen({ section }: { section?: Section }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const large = useLargeText();
  const [webPage, setWebPage] = useState<Section | 'home'>('home');
  const page = section ?? webPage;
  function open(next: Section) {
    if (page === next) return;
    if (isWeb) setWebPage(next);
    else router.push(routes[next]);
  }
  const browse = () => open('all');
  const goBack = () => setWebPage(page === 'basics' ? 'path' : 'home');

  const language = useLanguage();
  const t = useStrings();
  const name = useSavedName();
  usePrepareWelcome('upi', language ?? 'hi', useName());

  if (language === undefined || name === undefined) return <View style={styles.page} />;
  if (language === null || name === null) return section ? <Redirect href="/" /> : <Welcome />;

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

  const title = page === 'basics' ? journey.basics[language] : page === 'path' ? journey.path[language] : allLessons;
  const compactBar = !isWeb && (list || width - insets.left - insets.right < layout.gridMinWidth);
  const tools = (
    <View style={[styles.top, !isWeb && styles.nativeTop]}>
      <View style={styles.brand}>
        <Mark size={layout.pictogram} />
        {!compactBar && <AppText variant="title">Nudge</AppText>}
      </View>
      <Press label={large ? t.normalText : t.largeText} selected={large}
        onPress={() => setLarge(!large)} style={styles.tool}>
        <AppText variant="control">{large ? 'A−' : 'A+'}</AppText>
      </Press>
      <PressLink href="/language" label={t.changeLanguage} style={[styles.tool, !isWeb && styles.languageTool]}>
        <SymbolView aria-hidden name={{ ios: 'globe', android: 'language', web: 'language' }}
          size={layout.icon} tintColor={colors.action} />
        <AppText variant="control" style={!isWeb && styles.language}>{languages.find(({ code }) => code === language)?.name}</AppText>
      </PressLink>
    </View>
  );

  const shortcuts = [
    { label: journey.path[language], section: 'path', icon: { ios: 'map', android: 'route', web: 'route' } },
    { label: t.moreLessons, section: 'all', icon: { ios: 'square.grid.2x2', android: 'grid_view', web: 'grid_view' } },
  ] as const;

  return (
    <View style={[styles.page, { paddingTop: section ? 0 : insets.top, paddingBottom: insets.bottom },
      !isWeb && { paddingHorizontal: spacing.lg + Math.max(insets.left, insets.right) }]}>
      {section && <Stack.Screen options={{ title, headerStyle: { backgroundColor: colors.paper } }} />}
      {!isWeb && !section && tools}
      <Head><title>Nudge</title></Head>
      <ScrollView key={page} style={styles.scroll} contentContainerStyle={styles.content}>
        {isWeb && tools}
        {isWeb && page !== 'home' && <Press label={page === 'basics' ? journey.path[language] : back} onPress={goBack} style={styles.more}>
          <AppText variant="lead" style={styles.moreText}>← {page === 'basics' ? journey.path[language] : back}</AppText>
        </Press>}
        {page === 'basics' ? <TapPractice language={language} /> :
          page === 'path' ? <LearningPath language={language} openBasics={() => open('basics')} /> :
          page === 'all' ? <>
          {isWeb && <AppText variant="homeTitle" accessibilityRole="header">{allLessons}</AppText>}
          <DemoLink />
          <Activities language={language} all />
        </> : <>
        <View style={styles.heading}>
          <AppText variant={isWeb ? 'homeTitle' : 'title'} accessibilityRole="header" style={styles.fill}>
            {name === 'none' ? t.homeTitle : names[name][language] + ', ' + (language === 'en' ? t.homeTitle.toLowerCase() : t.homeTitle)}
          </AppText>
          <CompanionSun size={isWeb ? layout.sun : layout.compactArt} />
        </View>
        {isWeb ? <>
          <ReturnVisit language={language} />
          <Press label={journey.path[language]} onPress={() => open('path')} style={styles.path}>
            <ForwardLabel>{journey.path[language]}</ForwardLabel>
          </Press>
        </> : <>
          <NextLesson language={language} />
          <View style={list ? styles.stack : styles.row}>
            {shortcuts.map(({ label, section, icon }) => (
              <Press key={section} label={label} onPress={() => open(section)} style={[styles.shortcut, list ? styles.wide : styles.half]}>
                <SymbolView aria-hidden name={icon} size={layout.icon} tintColor={colors.action} />
                <AppText variant="control" style={list ? styles.listText : styles.label}>{label}</AppText>
              </Press>
            ))}
          </View>
        </>}
        {Array.from({ length: Math.ceil(lessons.length / columns) }, (_, row) => (
          <View key={row} style={styles.row}>
            {lessons.slice(row * columns, (row + 1) * columns).map(([picture, title, href, tone]) => {
              const [backgroundColor, borderBottomColor] = lessonColors[tone];
              return (
                <PressLink key={picture} href={href} haptic label={title}
                  style={[styles.tile, list && styles.list, { backgroundColor, borderBottomColor }]}>
                  <LessonArt picture={picture} compact={list} />
                  <AppText variant="lead" style={list ? styles.listText : styles.label}>
                    {title}
                  </AppText>
                </PressLink>
              );
            })}
          </View>
        ))}
        {isWeb && <Press label={t.moreLessons} onPress={browse} style={styles.more}>
          <ForwardLabel>{t.moreLessons}</ForwardLabel>
        </Press>}
        </>}
      </ScrollView>
      {page !== 'basics' && <VoiceLesson onBrowse={browse} language={language} large={large} compact={fontScale >= layout.listScale} />}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper, alignItems: 'center', paddingHorizontal: spacing.lg },
  scroll: { flex: 1, width: '100%', maxWidth: layout.homeWidth },
  content: { gap: spacing.md, paddingTop: spacing.sm },
  top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  nativeTop: { width: '100%', maxWidth: layout.homeWidth, flexWrap: 'nowrap', paddingVertical: spacing.xs },
  languageTool: { flexShrink: 1 },
  language: { flexShrink: 1 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginRight: 'auto' },
  tool: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs,
    minWidth: layout.touch, minHeight: layout.touch, paddingHorizontal: spacing.sm,
    borderRadius: radius.card, backgroundColor: colors.tool,
  },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  fill: { flex: 1 },
  row: { flexDirection: 'row', gap: spacing.md },
  stack: { gap: spacing.sm },
  shortcut: {
    alignItems: 'center', justifyContent: 'center', gap: spacing.xs, minHeight: layout.touch,
    padding: spacing.sm, borderRadius: radius.lesson, borderWidth: 1, borderColor: colors.actionSoft, backgroundColor: colors.card,
  },
  half: { flex: 1 },
  wide: { flexDirection: 'row', gap: spacing.md, paddingHorizontal: spacing.lg },
  tile: {
    flexGrow: 1, flexBasis: 0, alignItems: 'center', justifyContent: 'center',
    padding: spacing.sm, borderRadius: radius.lesson,
    // Android cuts a single edge flat across the rounded corners.
    borderBottomWidth: isWeb ? layout.lessonEdge : 0,
  },
  list: { flexDirection: 'row', gap: spacing.md, justifyContent: 'flex-start' },
  listText: { flex: 1 },
  label: { textAlign: 'center' },
  path: { minHeight: layout.touch, justifyContent: 'center', paddingHorizontal: spacing.lg, backgroundColor: colors.tool, borderRadius: radius.card },
  more: {
    flexDirection: 'row', gap: spacing.sm, minHeight: layout.touch,
    alignItems: 'center', justifyContent: 'center', borderRadius: radius.control,
  },
  moreText: { color: colors.action, flexShrink: 1 },
});
