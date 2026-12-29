import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import Head from 'expo-router/head';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useReducer, useRef, type ComponentProps, type ComponentRef } from 'react';
import { AccessibilityInfo, BackHandler, Linking, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { replies } from '@/companion/replies';
import { actionsFor, channels, groups, prompts, safetyLines, safetyTitle, scenes, type Group, type Scene } from '@/companion/safety';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LessonArt } from '@/components/lesson-art';
import { Press } from '@/components/press';
import { homeRoute } from '@/home-route';
import { useLanguage, useStrings } from '@/i18n/language';
import { colors, layout, lessonColors, radius, spacing } from '@/theme';
import { following, initialJourney, navigate, narration } from './safety/journey';
import { labels } from './safety/labels';
import { useNarration } from './safety/use-narration';

const lines = new Map(safetyLines());
const icons = {
  call: { ios: 'phone', android: 'call', web: 'call' },
  video: { ios: 'video', android: 'videocam', web: 'videocam' },
  chat: { ios: 'message', android: 'chat_bubble', web: 'chat_bubble' },
  pay: { ios: 'creditcard', android: 'credit_card', web: 'credit_card' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  next: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  back: { ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' },
  pause: { ios: 'pause', android: 'pause', web: 'pause' },
  play: { ios: 'play', android: 'play_arrow', web: 'play_arrow' },
  replay: { ios: 'arrow.counterclockwise', android: 'replay', web: 'replay' },
} as const;

function Icon({ name, color = colors.voice }: { name: keyof typeof icons; color?: string }) {
  return <SymbolView name={icons[name]} tintColor={color} size={layout.icon} aria-hidden />;
}

function Link({ label, icon, ...props }: Pick<ComponentProps<typeof Press>, 'label' | 'onPress' | 'accessibilityState' | 'testID'> & {
  icon?: keyof typeof icons;
}) {
  return (
    <Press label={label} style={styles.link} {...props}>
      {icon && <Icon name={icon} />}
      <AppText variant="control" style={styles.linkText}>{label}</AppText>
    </Press>
  );
}

function Row({ title, channel, selected, onPress, testID }: {
  testID: string; title: string; channel?: string; selected: boolean; onPress: () => void;
}) {
  return (
    <Press testID={testID} label={channel ? title + '. ' + channel : title} selected={selected} onPress={onPress}
      style={[styles.row, selected && styles.selected]}>
      <View style={styles.grow}>
        <AppText variant="lead">{title}</AppText>
        {channel && <AppText variant="small">{channel}</AppText>}
      </View>
      <Icon name={selected ? 'check' : 'next'} />
    </Press>
  );
}

function Request({ scene }: { scene: Scene }) {
  const l = useLanguage() ?? 'hi';
  const pay = scene.channel === 'pay';
  const amount = pay && scene.message[l].match(/₹[\d,]+/)?.[0];
  return (
    <View style={[styles.request, pay ? styles.payment : scene.channel === 'chat' && styles.chat]}>
      <View style={styles.inline}>
        <Icon name={scene.channel} color={pay ? colors.pay : colors.ink} />
        <AppText variant="control" style={[styles.grow, pay && styles.blue]}>{channels[scene.channel][l]}</AppText>
      </View>
      {amount && <AppText variant="display" style={styles.blue}>{amount}</AppText>}
      <AppText variant="lead">“{scene.message[l]}”</AppText>
    </View>
  );
}

function ImmediateHelp() {
  const l = useLanguage() ?? 'hi';
  return (
    <>
      <AppText>{labels.private[l]}</AppText>
      <AppText variant="lead" accessibilityRole="header">{labels.lost[l]}</AppText>
      {[labels.call, labels.bank, labels.report].map((line, index) => (
        <View key={index} style={styles.step}>
          <AppText variant="lead" style={styles.green}>{index + 1}.</AppText>
          <View style={styles.grow}>
            <AppText variant={index === 0 ? 'control' : 'body'}>{line[l]}</AppText>
            {index === 0 && <>
              <AppText selectable variant="display" style={styles.green}>1930</AppText>
              {/* Opens the dialler with the number filled in. The person still has to press call. */}
              <Button testID="safety-dial" label={labels.dial[l]} onPress={() => void Linking.openURL('tel:1930').catch(() => {})} />
            </>}
            {index === 2 && <AppText selectable variant="control">cybercrime.gov.in</AppText>}
          </View>
        </View>
      ))}
      <View style={styles.attempt}>
        <AppText variant="lead" accessibilityRole="header">{labels.attempt[l]}</AppText>
        <AppText>{labels.chakshu[l]}</AppText>
        <AppText selectable variant="control">sancharsaathi.gov.in</AppText>
      </View>
    </>
  );
}

export function Safety() {
  const language = useLanguage();
  const l = language ?? 'hi';
  const strings = useStrings();
  const { help } = useLocalSearchParams<{ help?: string }>();
  const router = useRouter();
  const [journey, go] = useReducer(navigate, help === '1', initialJourney);
  const { page, previous } = journey;
  const voice = useNarration(journey, language === undefined ? undefined : l);
  const { fontScale, height, width } = useWindowDimensions();
  const pin = fontScale < layout.listScale && height > layout.shortCheckoutHeight;
  // Leave room for two readable columns only on short, wide screens.
  const split = page.kind === 'scene' && height <= layout.shortCheckoutHeight && width >= 600 && fontScale < layout.listScale;
  const heading = useRef<ComponentRef<typeof View>>(null);
  const scene = page.kind === 'scene' ? page.scene : undefined;
  const stage = page.kind === 'scene' ? page.stage : undefined;
  const expanded = page.kind === 'scene' && !!page.expanded;
  const next = scene && following(scene);
  const title = page.kind === 'help' ? labels.help[l] : page.kind === 'group' ? groups[page.group][l]
    : scene ? scene.title[l] : safetyTitle[l];
  const key = [page.kind, title, stage].join('/');
  const back = useCallback(() => {
    if (previous) go('back');
    else if (router.canGoBack()) router.back();
    else router.replace(homeRoute);
  }, [previous, router]);

  useFocusEffect(useCallback(() => {
    if (process.env.EXPO_OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { back(); return true; });
    return () => sub.remove();
  }, [back]));

  useEffect(() => {
    const control = heading.current;
    if (!control) return;
    if (process.env.EXPO_OS === 'web') control.focus();
    else AccessibilityInfo.sendAccessibilityEvent(control, 'focus');
  }, [key]);

  const bar = (
    <View style={[styles.bar, split && styles.wide]}>
      <Press testID="safety-back" label={strings.back} onPress={back} style={styles.back}><Icon name="back" /></Press>
      {page.kind !== 'help' && (
        <Press testID="safety-help" label={labels.help[l]} style={styles.help} onPress={() => go('help')}>
          <AppText variant="control" style={[styles.violet, styles.centered]}>{labels.help[l]}</AppText>
        </Press>
      )}
      <Press testID="safety-close" label={strings.close} style={styles.close} onPress={() => router.dismissTo(homeRoute)}>
        <AppText variant="control" style={styles.green}>{strings.close}</AppText>
      </Press>
    </View>
  );

  const playing = voice.status === 'playing';
  const safe = stage === 'safe';
  const guide = page.kind !== 'group' && (
    <View style={styles.guide}>
      <View style={styles.tools}>
        <AppText variant="control">{labels.guide[l]}</AppText>
        {stage === 'message' && <Link testID="safety-clue" label={labels.clue[l]} onPress={() => go('hint')} />}
      </View>
      {page.kind === 'menu' && <AppText>{prompts.rule[l]}</AppText>}
      {page.kind === 'help' && <AppText>{replies.realFraud[l]}</AppText>}
      {scene && stage !== 'message' && <AppText variant="control" style={styles.violet}>{labels.rule[l]}</AppText>}
      {scene && stage !== 'message' && (
        <AppText variant="lead" accessibilityLiveRegion="polite">
          {(safe ? prompts.safe[l] + ' ' : '') + scene.lesson[l]}
        </AppText>
      )}
      {voice.status === 'unavailable' && <AppText variant="small">{labels.textOnly[l]}</AppText>}
      <View style={styles.audio}>
        <Link testID="safety-play" icon={playing ? 'pause' : 'play'} onPress={voice.toggle}
          label={(playing ? labels.pause : voice.status === 'paused' ? labels.resume : labels.listen)[l]} />
        <Link testID="safety-replay" icon="replay" label={labels.replay[l]} onPress={voice.replay} />
        <Link testID="safety-quiet" label={(voice.quiet ? labels.unmute : labels.mute)[l]} onPress={voice.toggleQuiet} />
      </View>
      {stage === 'message' && <>
        <Link label={(expanded ? labels.less : labels.read)[l]} accessibilityState={{ expanded }} onPress={() => go('expand')} />
        {expanded && <AppText>{narration(page).split(',').map(id => lines.get(id)?.[l]).join(' ')}</AppText>}
      </>}
    </View>
  );
  return (
    <SafeAreaView style={styles.screen}>
      <Stack.Screen options={{ title, headerShown: false, gestureEnabled: !previous }} />
      <Head><title>{title + ' - Nudge'}</title></Head>
      {pin && bar}
      <ScrollView key={key} contentContainerStyle={styles.scroll}>
        {!pin && bar}
        <View style={[styles.content, split && styles.wide, split && styles.split]}>
          <View style={[styles.intro, split && styles.grow]}>
            <View>
              {scene && <AppText variant="small">{labels.practice[l]}</AppText>}
              <View ref={heading} accessible accessibilityRole="header" accessibilityLabel={title} tabIndex={-1}>
                <AppText variant="title">{title}</AppText>
              </View>
            </View>
            {scene && <Request scene={scene} />}
          </View>
          <View style={[styles.sections, split && styles.grow]}>
            {page.kind === 'menu' && <>
              {guide}
              <View style={styles.inline}>
                <LessonArt picture="safety" compact />
                <View style={styles.grow}>
                  <AppText variant="control">{labels.refund[l]}</AppText>
                  <AppText variant="small">{channels.pay[l]}</AppText>
                </View>
              </View>
              <Button testID="safety-start" label={labels.start[l]} onPress={() => go({ start: scenes[0] })} />
              <View style={styles.topics}>
                <AppText variant="lead">{labels.topic[l]}</AppText>
                {(Object.keys(groups) as Group[]).map(group => (
                  <Row testID={'topic-' + group} key={group} title={groups[group][l]} selected={page.selected === group} onPress={() => go({ group })} />
                ))}
              </View>
            </>}
            {page.kind === 'group' && (
              <View>
                {scenes.filter(item => item.group === page.group).map(item => (
                  <Row testID={'example-' + item.id} key={item.id} title={item.title[l]} channel={channels[item.channel][l]}
                    selected={item === page.selected} onPress={() => go({ start: item })} />
                ))}
              </View>
            )}
            {page.kind === 'help' && <ImmediateHelp />}
            {page.kind === 'scene' && <>
              {stage === 'message' ? (
                <View style={styles.answers}>
                  <AppText variant="lead">{labels.question[l]}</AppText>
                  {actionsFor(page.scene).map(action => {
                    const chosen = page.selected === action.stage;
                    return (
                      <Press testID={'answer-' + action.stage} key={action.stage} selected={chosen} style={[styles.answer, chosen && styles.selected]}
                        label={action.label[l]} onPress={() => go(action.stage)}>
                        {chosen && <Icon name="check" />}
                        <AppText variant="lead" style={styles.answerText}>{action.label[l]}</AppText>
                      </Press>
                    );
                  })}
                </View>
              ) : stage !== 'hint' && (
                <View style={styles.summary}>
                  <View style={styles.grow}>
                    <AppText variant="small">{labels.chosen[l]}</AppText>
                    <View style={styles.inline}>
                      {safe && <Icon name="check" />}
                      <AppText variant="lead" style={styles.shrink}>{(safe ? page.scene.safe : page.scene.risky)[l]}</AppText>
                    </View>
                  </View>
                  <Link testID="safety-edit" label={labels.edit[l]} onPress={() => go('edit')} />
                </View>
              )}
            </>}
            {page.kind !== 'menu' && guide}
            {scene && (safe ? (
              <Button testID="safety-next" label={next ? labels.next[l] + ' · ' + next.title[l] : labels.all[l]} onPress={() => go('next')} />
            ) : stage !== 'message' && <>
              <Button testID="safety-correct" label={scene.safe[l]} onPress={() => go('safe')} />
              <Button secondary testID="safety-retry" label={labels.again[l]} onPress={() => go('retry')} />
            </>)}
            {page.kind !== 'menu' && (
              <View style={styles.tools}>
                {scene && <Link label={groups[scene.group][l]} onPress={() => go({ group: scene.group })} />}
                {(!safe || !!next) && <Link testID="safety-all" label={labels.all[l]} onPress={() => go('menu')} />}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const column = { width: '100%', maxWidth: layout.maxWidth + 2 * spacing.lg, alignSelf: 'center' } as const;
const center = { minHeight: layout.touch, justifyContent: 'center', alignItems: 'center', minWidth: layout.touch } as const;
const inline = { flexDirection: 'row', alignItems: 'center', gap: spacing.sm } as const;
const rule = { borderBottomWidth: 1, borderBottomColor: colors.actionSoft } as const;
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  scroll: { paddingBottom: spacing.xl },
  content: { ...column, padding: spacing.lg, gap: spacing.lg },
  wide: { maxWidth: layout.wideMaxWidth },
  split: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: spacing.sm },
  intro: { gap: spacing.lg },
  sections: { gap: spacing.lg },
  grow: { flex: 1 },
  shrink: { flexShrink: 1 },
  green: { color: colors.voice },
  blue: { color: colors.pay },
  violet: { color: colors.whatIf },
  centered: { textAlign: 'center' },
  bar: { ...column, ...inline, ...rule, justifyContent: 'space-between', flexWrap: 'wrap', paddingVertical: spacing.xs, paddingHorizontal: spacing.sm },
  back: center,
  help: { ...center, marginLeft: 'auto', paddingVertical: spacing.xs, paddingHorizontal: spacing.md, backgroundColor: lessonColors.violet[0], borderRadius: radius.control },
  close: { ...center, paddingVertical: spacing.xs, paddingHorizontal: spacing.sm, marginLeft: 'auto' },
  inline,
  topics: { paddingTop: spacing.xs },
  row: { ...inline, ...rule, minHeight: layout.rowTouch, paddingHorizontal: spacing.xs, paddingVertical: spacing.sm },
  selected: { backgroundColor: colors.voiceHint, borderColor: colors.action },
  step: { ...inline, alignItems: 'flex-start' },
  attempt: { gap: spacing.xs, paddingTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.actionSoft },
  request: { padding: spacing.lg, gap: spacing.sm, backgroundColor: lessonColors.violet[0], borderRadius: radius.card },
  payment: { backgroundColor: colors.paySoft },
  chat: { backgroundColor: colors.page, borderBottomLeftRadius: 0 },
  answers: { gap: spacing.md },
  answer: { ...center, ...inline, borderWidth: 1, borderColor: colors.line, padding: spacing.md, borderRadius: radius.control, backgroundColor: colors.card },
  answerText: { flexShrink: 1, textAlign: 'center' },
  summary: { ...inline, ...rule, paddingBottom: spacing.md },
  guide: { backgroundColor: colors.companionSoft, borderRadius: radius.card, paddingHorizontal: spacing.lg,
    paddingTop: spacing.md, paddingBottom: spacing.xs, gap: spacing.xs },
  tools: { ...inline, flexWrap: 'wrap', justifyContent: 'space-between' },
  audio: { ...inline, flexWrap: 'wrap', columnGap: spacing.lg },
  link: { ...center, ...inline, paddingVertical: spacing.xs, alignSelf: 'flex-start', flexShrink: 1, gap: spacing.xs },
  linkText: { flexShrink: 1, color: colors.voice, textDecorationLine: 'underline' },
});
