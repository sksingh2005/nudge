import { Activities } from './activities';
import { Press } from '@/components/press';
import { VoiceLesson } from './voice-lesson';
import { ReturnVisit } from './return-visit';
import Head from 'expo-router/head';
import { SymbolView } from 'expo-symbols';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { BackHandler, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePrepareWelcome } from '@/audio/use-welcome';
import { AppText } from '@/components/app-text';
import { words } from '@/recipe/pay-home';
import { Mark } from '@/components/mark';
import { PressLink } from '@/components/press-link';
import { useLanguage, useStrings } from '@/i18n/language';
import { languages } from '@/i18n/strings';
import { useName, useSavedName } from '@/learner';
import { Welcome } from '@/screens/welcome';
import { colors, layout, radius, spacing } from '@/theme';

export function Home() {
  const insets = useSafeAreaInsets();
  const language = useLanguage();
  const t = useStrings();
  const name = useSavedName();
  usePrepareWelcome('upi', language ?? 'hi', useName());

  const [all, setAll] = useState(false);
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const { height } = useWindowDimensions();
  function browse() {
    setAll(true);
    list.current?.scrollTo({ y: 0, animated: false });
  }
  useFocusEffect(useCallback(() => {
    if (!all || process.env.EXPO_OS !== 'android') return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      setAll(false);
      return true;
    });
    return () => back.remove();
  }, [all]));

  // The web draws this before it can read the saved choice.
  if (language === undefined || name === undefined) return <View style={styles.page} />;
  if (language === null || name === null) return <Welcome />;
  const allLessons = words('सभी अभ्यास', 'सर्व सराव', 'All lessons')[language];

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
      <ScrollView ref={list} key={all ? 'practice' : 'home'} style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.halves}>
          <View style={styles.intro}>
            <AppText variant="display" accessibilityRole="header" accessibilityLiveRegion="polite">
              {all ? allLessons : t.homeTitle}
            </AppText>
            <AppText variant="small" style={styles.promise}>{all ? t.noRealMoney : t.promise}</AppText>
            {!all && <VoiceLesson language={language} onBrowse={browse} />}
          </View>
          <View style={styles.tasks}>
            {!all && <ReturnVisit language={language} />}
            <Activities language={language} all={all} />
          </View>
        </View>
      </ScrollView>
      <View style={[styles.bottom, { paddingBottom: insets.bottom }]}>
        {all && (
          <ScrollView style={[styles.helper, { maxHeight: height * 0.4 }]} alwaysBounceVertical={false}
            contentContainerStyle={styles.helperContent}>
            <VoiceLesson language={language} onBrowse={browse} compact />
          </ScrollView>
        )}
        <View accessibilityRole="tablist" style={styles.tabs}>
          {[false, true].map(practice => {
            const selected = practice === all;
            const label = practice ? allLessons : words('होम', 'मुख्यपृष्ठ', 'Home')[language];
            const color = selected ? colors.action : colors.muted;
            return (
              <Press key={label} label={label} selected={selected} accessibilityRole="tab"
                accessibilityState={{ selected }} onPress={() => setAll(practice)}
                style={[styles.tab, selected && styles.active]}>
                <SymbolView aria-hidden size={layout.icon} tintColor={color} name={practice
                  ? { ios: 'book', android: 'menu_book', web: 'menu_book' }
                  : { ios: 'house', android: 'home', web: 'home' }} />
                <AppText variant="control" maxFontSizeMultiplier={layout.pinnedTextScale} style={{ color }}>{label}</AppText>
              </Press>
            );
          })}
        </View>
      </View>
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
  content: { alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.lg },
  halves: {
    width: '100%',
    maxWidth: layout.wideMaxWidth,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    columnGap: spacing.xxl,
    rowGap: spacing.md,
  },
  intro: { flexGrow: 1, flexShrink: 1, flexBasis: 300, maxWidth: '100%', gap: spacing.sm },
  bottom: { alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  helper: { width: '100%', maxWidth: layout.wideMaxWidth, flexGrow: 0 },
  helperContent: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  tabs: { flexDirection: 'row', width: '100%', maxWidth: layout.wideMaxWidth },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: layout.rowTouch,
    paddingVertical: spacing.sm, borderTopWidth: 3, borderColor: 'transparent' },
  active: { borderColor: colors.action, backgroundColor: colors.actionSoft },
  tasks: { gap: spacing.md, flexGrow: 1, flexShrink: 1, flexBasis: 380, maxWidth: '100%' },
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
