import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useReducer, useRef, useState, type ComponentRef } from 'react';
import { AppState, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSpeaking } from '@/audio/speaking';
import { sourceOf } from '@/audio/use-voice';
import { prepareVoice, speak, stopSpeaking } from '@/audio/voice';
import { AppText } from '@/components/app-text';
import { Art } from '@/components/art';
import { Button } from '@/components/button';
import { Press } from '@/components/press';
import { homeRoute } from '@/home-route';
import { describe, formatInr } from '@/recipe/describe';
import { demoLine, demoReducer, startDemo, type DemoAction } from '@/session/demo';
import { totalInr } from '@/session/session';
import { colors, layout, radius, spacing } from '@/theme';

const headings = {
  search: 'Book a bus for Saturday',
  correction: 'Check the travel date',
  consequence: 'What would have happened?',
  change: 'Change just the date',
  ticket: 'Your Saturday ticket',
  return: 'Welcome back',
  alone: 'Try it on your own',
  done: 'Saturday it is!',
};

export function Demo() {
  const [state, dispatch] = useReducer(demoReducer, null, () => startDemo(new Date()));
  const [english, setEnglish] = useState(true);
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
  const translation = demoLine(state, 'en');
  const source = sourceOf(hindi, 'hi');
  const preview = scene === 'consequence';
  const ticket = preview || scene === 'ticket' || scene === 'done';
  const choose = scene === 'correction' || scene === 'change' || scene === 'alone';
  const saturday = Number(attempt.wants.date);
  const date = (day: number) => describe('date', day, attempt, 'en');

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

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <View style={styles.top}>
        <AppText variant="control">Nudge · 1-minute demo</AppText>
        <Press label="Exit demo" style={styles.tap} onPress={() => router.canGoBack() ? router.back() : router.replace('/')}>
          <AppText variant="control" style={styles.link}>Exit</AppText>
        </Press>
      </View>
      <ScrollView ref={scroll} contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + spacing.xl }]}>
        <View style={styles.column}>
          <View>
            <AppText variant="small">{scene === 'return' ? 'Simulated return visit · Three days later' : 'Practice only · No real money'}</AppText>
            <AppText variant="title" accessibilityRole="header">{headings[scene]}</AppText>
          </View>
          {scene !== 'return' && (
            <View style={[styles.card, preview && styles.preview]}>
              <View style={styles.route}>
                <Art picture={attempt.recipe.picture} size={layout.pictogram} />
                <AppText variant="lead" style={styles.flex}>Lucknow → Rampur</AppText>
              </View>
              {choose ? (
                <>
                  <AppText variant="small">Travel on Saturday. Choose the date for your ticket.</AppText>
                  {day(scene === 'alone' ? 1 : 0)}
                  {day(scene === 'alone' ? 0 : 1)}
                </>
              ) : (
                <>
                  <AppText variant="small">{ticket ? 'Practice ticket' : 'Preselected travel date'}</AppText>
                  <AppText variant="lead">{date(Number(session.choices.date))}</AppText>
                  {ticket && (
                    <View style={styles.stub}>
                      <AppText>Neela Tara Bus · 09:00 · Seat 4</AppText>
                      <AppText variant="control">{formatInr(totalInr(session, attempt))} · ₹0 charged</AppText>
                    </View>
                  )}
                </>
              )}
            </View>
          )}
          {scene === 'search' && <AppText>Leave Sunday selected and tap Search buses to hear how Nudge helps. The demo fills in the bus and seat.</AppText>}
          {preview && <AppText>A Sunday ticket would leave you without a ride on Saturday. You can still change it here.</AppText>}
          {scene === 'alone' && <AppText>Nudge will stay quiet while you choose.</AppText>}
          {scene === 'done' && <AppText>You chose the travel date yourself. Your demo stays separate from your practice history.</AppText>}
          {hindi && (
            <View style={styles.voice}>
              <View style={styles.row}>
                <AppText variant="control">Nudge · हिन्दी</AppText>
                {source !== undefined && (
                  <Press label={speaking ? 'Stop' : 'Replay'} style={styles.tap}
                    onPress={() => speaking ? stopSpeaking() : speak(source)}>
                    <AppText variant="control" style={styles.link}>{speaking ? 'Stop' : 'Replay'}</AppText>
                  </Press>
                )}
              </View>
              <View accessibilityLiveRegion="polite">
                <AppText variant="caption" accessibilityLanguage="hi-IN">{hindi.text}</AppText>
                {english && <AppText style={styles.translation}>{translation?.text}</AppText>}
              </View>
              <Press label="English captions" selected={english} style={styles.tap} onPress={() => setEnglish(value => !value)}>
                <AppText variant="control" style={styles.link}>English captions · {english ? 'On' : 'Off'}</AppText>
              </Press>
            </View>
          )}
          {scene === 'search' && <Button label="Search buses" onPress={() => act('search')} />}
          {scene === 'correction' && <Button secondary label="What if I kept Sunday?" onPress={() => act('preview')} />}
          {preview && <Button label="Go back and change the date" onPress={() => act('back')} />}
          {scene === 'ticket' && <Button label="Simulate a return visit" onPress={() => act('return')} />}
          {scene === 'return' && <Button label="Try the date on my own" onPress={() => act('alone')} />}
          {(scene === 'return' || scene === 'done') && (
            <Button secondary={scene === 'return'} label="Explore Nudge" onPress={() => router.dismissTo(homeRoute)} />
          )}
          {scene === 'done' && <Button secondary label="Replay demo" onPress={() => act('restart')} />}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap',
    paddingHorizontal: spacing.lg, backgroundColor: colors.card, borderBottomWidth: 2, borderColor: colors.action },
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
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' },
  voice: { backgroundColor: colors.companionSoft, borderRadius: radius.tile, paddingHorizontal: spacing.lg },
  translation: { marginTop: spacing.sm },
  tap: { minHeight: layout.touch, minWidth: layout.touch, justifyContent: 'center', alignItems: 'center' },
  link: { color: colors.action },
});
