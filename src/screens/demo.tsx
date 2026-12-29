import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useReducer, useRef, useState, type ComponentRef } from 'react';
import { AppState, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSpeaking } from '@/audio/speaking';
import { sourceOf } from '@/audio/use-voice';
import { prepareVoice, speak, stopSpeaking } from '@/audio/voice';
import { AppText } from '@/components/app-text';
import { Art } from '@/components/art';
import { Button } from '@/components/button';
import { Press } from '@/components/press';
import { useLanguage } from '@/i18n/language';
import { homeRoute, isWeb } from '@/home-route';
import { describe, formatInr } from '@/recipe/describe';
import { demoLine, demoReducer, startDemo, type DemoAction } from '@/session/demo';
import { totalInr } from '@/session/session';
import { colors, layout, radius, spacing } from '@/theme';

const headings = {
  search: ['Book a bus for Saturday', 'शनिवार की बस बुक करें'],
  correction: ['Choose Saturday', 'शनिवार चुनें'],
  consequence: ['If you chose Sunday', 'अगर आप रविवार चुनते'],
  change: ['Choose Saturday', 'शनिवार चुनें'],
  ticket: ['Your Saturday ticket', 'आपका शनिवार का टिकट'],
  return: ['Welcome back', 'फिर से स्वागत है'],
  alone: ['Choose Saturday on your own', 'अब खुद शनिवार चुनें'],
  done: ['You chose Saturday!', 'आपने शनिवार चुन लिया!'],
};

export function Demo() {
  const [state, dispatch] = useReducer(demoReducer, null, () => startDemo(new Date()));
  const saved = useLanguage();
  const [language, setLanguage] = useState<'hi' | 'en'>();
  const lang = language ?? (!isWeb && saved === 'hi' ? 'hi' : 'en');
  const english = lang === 'en';
  const text = (en: string, hi: string) => english ? en : hi;
  const { height, fontScale } = useWindowDimensions();
  const pin = !isWeb && height / fontScale >= layout.shortCheckoutHeight;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const speaking = useSpeaking();
  const { scene, practice: { session, attempt } } = state;
  useEffect(() => {
    if (state.scene !== 'search') return;
    const correction = sourceOf(demoLine(demoReducer(state, 'search'), 'hi'), 'hi');
    if (typeof correction === 'number') prepareVoice([correction]);
  }, [state]);
  const hindi = demoLine(state, 'hi');
  const caption = english ? demoLine(state, 'en') : hindi;
  const source = sourceOf(hindi, 'hi');
  const preview = scene === 'consequence';
  const ticket = preview || scene === 'ticket' || scene === 'done';
  const choose = scene === 'correction' || scene === 'change' || scene === 'alone';
  const saturday = Number(attempt.wants.date);
  const date = (day: number) => describe('date', day, attempt, lang);

  useFocusEffect(useCallback(() => {
    if (source !== undefined) speak(source);
    const subscription = AppState.addEventListener('change', next => {
      if (next !== 'active') stopSpeaking();
    });
    return () => { subscription.remove(); stopSpeaking(); };
  }, [source, scene]));

  function act(action: DemoAction) {
    stopSpeaking();
    dispatch(action);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  function day(offset: number) {
    const label = date(saturday + offset);
    const ring = scene !== 'alone' && offset === 0;
    return (
      <Press label={label} style={[styles.day, ring && styles.ring]}
        onPress={() => act(offset ? 'sunday' : 'saturday')}>
        <AppText variant="control">{label}</AppText>
      </Press>
    );
  }

  const primary = scene === 'search' ? (
    <Button label={text('Search buses', 'बसें खोजें')} onPress={() => act('search')} />
  ) : preview ? (
    <Button label={text('Change the date', 'तारीख बदलें')} onPress={() => act('back')} />
  ) : scene === 'ticket' ? (
    <Button label={text('Practise again', 'फिर अभ्यास करें')} onPress={() => act('return')} />
  ) : scene === 'return' ? (
    <Button label={text('Try on my own', 'खुद कोशिश करें')} onPress={() => act('alone')} />
  ) : null;

  return (
    <View style={[styles.page, { paddingTop: insets.top, paddingBottom: insets.bottom,
      paddingHorizontal: Math.max(insets.left, insets.right) }]}>
      <View style={styles.top}>
        <Press label={text('Exit demo', 'डेमो बंद करें')} style={styles.tap}
          onPress={() => router.canGoBack() ? router.back() : router.replace(homeRoute)}>
          <AppText variant="control" style={styles.link}>{text('Exit', 'बंद करें')}</AppText>
        </Press>
        <AppText variant="control">{text('Bus demo', 'बस का डेमो')}</AppText>
        <Press label={text('हिन्दी में पढ़ें', 'Read in English')} style={styles.tap}
          onPress={() => setLanguage(english ? 'hi' : 'en')}>
          <AppText variant="control" style={styles.link}>{text('हिन्दी', 'English')}</AppText>
        </Press>
      </View>
      <ScrollView ref={scroll} style={styles.flex} contentContainerStyle={styles.scroll}>
        <View style={styles.column}>
          <View>
            {scene === 'return' && <AppText>{text('Imagine it’s three days later', 'मान लीजिए तीन दिन बीत गए')}</AppText>}
            <AppText variant="title" accessibilityRole="header">{headings[scene][english ? 0 : 1]}</AppText>
          </View>
          {scene !== 'return' && (
            <View style={[styles.card, preview && styles.preview]}>
              {!choose && (
                <View style={styles.route}>
                  <Art picture={attempt.recipe.picture} size={layout.pictogram} />
                  <AppText variant="lead" style={styles.flex}>{text('Lucknow → Rampur', 'लखनऊ → रामपुर')}</AppText>
                </View>
              )}
              {choose ? (
                <>
                  {day(scene === 'alone' ? 1 : 0)}
                  {day(scene === 'alone' ? 0 : 1)}
                </>
              ) : (
                <>
                  <AppText>{ticket ? text('Practice ticket', 'अभ्यास का टिकट') : text('Selected date', 'चुनी हुई तारीख')}</AppText>
                  <AppText variant="lead">{date(Number(session.choices.date))}</AppText>
                  {ticket && (
                    <View style={styles.stub}>
                      <AppText>{text('Neela Tara · 09:00 · Seat 4', 'नीला तारा · 09:00 · सीट 4')}</AppText>
                      <AppText variant="control">{formatInr(totalInr(session, attempt))} · {text('₹0 charged', 'कोई पैसे नहीं कटे')}</AppText>
                    </View>
                  )}
                </>
              )}
            </View>
          )}
          {caption && (
            <View style={styles.voice}>
              <View accessibilityLiveRegion="polite">
                <AppText variant="caption" accessibilityLanguage={english ? 'en-IN' : 'hi-IN'}>{caption.text}</AppText>
              </View>
              {source !== undefined && (
                <Press label={speaking ? text('Stop', 'रोकें') : text('Listen again in Hindi', 'फिर सुनें')}
                  style={styles.listen} onPress={() => speaking ? stopSpeaking() : speak(source)}>
                  <AppText variant="control" style={styles.link}>
                    {speaking ? text('Stop', 'रोकें') : text('Listen again in Hindi', 'फिर सुनें')}
                  </AppText>
                </Press>
              )}
            </View>
          )}
          {scene === 'correction' && <Button secondary label={text('What if I kept Sunday?', 'अगर रविवार ही रखा तो?')} onPress={() => act('preview')} />}
          {!pin && primary}
          {scene === 'done' && (
            <>
              <Button label={text('Explore Nudge', 'और अभ्यास करें')} onPress={() => router.dismissTo(homeRoute)} />
              <Button secondary label={text('Replay demo', 'डेमो फिर से देखें')} onPress={() => act('restart')} />
            </>
          )}
        </View>
      </ScrollView>
      {pin && primary && (
        <View style={styles.footer}>
          <View style={styles.column}>{primary}</View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap',
    paddingHorizontal: spacing.lg, backgroundColor: colors.card, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  scroll: { alignItems: 'center', padding: spacing.lg },
  column: { width: '100%', maxWidth: layout.maxWidth, gap: spacing.md },
  card: { backgroundColor: colors.card, padding: spacing.lg, gap: spacing.sm, borderRadius: radius.tile },
  preview: { backgroundColor: colors.whatIfSoft, borderWidth: 2, borderColor: colors.whatIf },
  route: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  stub: { borderTopWidth: 1, borderColor: colors.line, borderStyle: 'dashed', paddingTop: spacing.sm },
  day: { minHeight: layout.touch, justifyContent: 'center', paddingHorizontal: spacing.md,
    borderRadius: radius.control, borderWidth: 1, borderColor: colors.line },
  ring: { borderWidth: 4, borderColor: colors.companion },
  footer: { alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  voice: { backgroundColor: colors.companionSoft, borderRadius: radius.tile, paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  listen: { minHeight: layout.touch, justifyContent: 'center', alignSelf: 'flex-start' },
  tap: { minHeight: layout.touch, minWidth: layout.touch, justifyContent: 'center', alignItems: 'center' },
  link: { color: colors.action },
});
