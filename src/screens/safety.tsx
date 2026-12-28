import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { replyClip } from '@/audio/spoken';
import { sourceOf } from '@/audio/use-voice';
import { speak, stopSpeaking } from '@/audio/voice';
import { replies } from '@/companion/replies';
import { actionsFor, channels, groups, prompts, safetyTitle, scenes, type Group, type Scene } from '@/companion/safety';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Press } from '@/components/press';
import { Screen } from '@/components/screen';
import { useLanguage } from '@/i18n/language';
import { words as t } from '@/recipe/pay-home';
import { colors, layout, radius, spacing } from '@/theme';

const topics = t('सभी उदाहरण', 'सगळी उदाहरणं', 'All examples');
const urgent = t('सच में ठगी हुई है?', 'खरंच फसवणूक झाली?', 'Did this happen to you?');
const replay = t('फिर सुनें', 'पुन्हा ऐका', 'Hear again');
const stop = t('आवाज़ रोकें', 'आवाज थांबवा', 'Stop voice');
const practice = t('सिर्फ़ अभ्यास', 'फक्त सराव', 'Practice only');
const help = t('अभी मदद लें', 'आता मदत घ्या', 'Get help now');
const question = t('आप क्या करना चाहेंगे?', 'तुम्ही काय कराल?', 'What would you like to do?');
const next = t('अगला उदाहरण', 'पुढचं उदाहरण', 'Next example');
const again = t('एक बार फिर देखें', 'पुन्हा पाहूया', 'Try this again');
const clue = t('किस बात पर ध्यान दें?', 'कशाकडे लक्ष द्यायचं?', 'What should I notice?');

type Stage = 'message' | 'safe' | 'pause' | 'hint';
type Page = { kind: 'menu' | 'help' } | { kind: 'group'; group: Group } |
  { kind: 'scene'; scene: Scene; stage: Stage };

function narration(page: Page): string {
  if (page.kind === 'help') return replyClip('realFraud');
  if (page.kind === 'menu') return 'safety/start';
  if (page.kind !== 'scene') return '';
  const { scene, stage } = page;
  if (stage === 'message') return 'safety/' + scene.id + '/message,safety/' + scene.id + '/choices';
  return [stage === 'hint' ? '' : 'safety/' + stage, 'safety/' + scene.id + '/lesson'].filter(Boolean).join(',');
}

export function Safety() {
  const l = useLanguage() ?? 'hi';
  const params = useLocalSearchParams<{ help?: string }>();
  const [page, setPage] = useState<Page>(() => params.help === '1' ? { kind: 'help' } : { kind: 'menu' });
  const [playing, setPlaying] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const generation = useRef(0);
  const clips = narration(page);
  const cancel = useCallback(() => {
    generation.current++;
    stopSpeaking();
    setPlaying(false);
  }, []);
  const play = useCallback(() => {
    cancel();
    const current = generation.current;
    const queue = clips.split(',');
    function read() {
      if (generation.current !== current) return;
      const clip = queue.shift();
      const source = clip && sourceOf({ clip }, l);
      if (!source) return setPlaying(false);
      setPlaying(true);
      speak(source, read);
    }
    read();
  }, [cancel, clips, l]);

  useFocusEffect(useCallback(() => {
    if (!quiet && clips && AppState.currentState !== 'background') play();
    const sub = AppState.addEventListener('change', state => { if (state !== 'active') cancel(); });
    return () => { sub.remove(); cancel(); };
  }, [play, cancel, quiet, clips]));

  function show(scene: Scene, stage: Stage = 'message'): Page {
    return { kind: 'scene', scene, stage };
  }
  const menu = () => setPage({ kind: 'menu' });
  const scene = page.kind === 'scene' ? page.scene : undefined;
  const stage = page.kind === 'scene' ? page.stage : undefined;
  const group = page.kind === 'group' ? page.group : scene?.group;
  const list = scenes.filter(item => item.group === group);
  const index = scene ? list.indexOf(scene) : -1;
  const following = list[index + 1];
  const title = page.kind === 'help' ? help[l] : scene ? scene.title[l] : group ? groups[group][l] : safetyTitle[l];
  const controls = clips && (
    <Press label={playing ? stop[l] : replay[l]} style={styles.link} onPress={() => {
      if (playing) { setQuiet(true); cancel(); }
      else if (quiet) setQuiet(false);
      else play();
    }}>
      <AppText variant="control" style={styles.action}>{playing ? stop[l] : replay[l]}</AppText>
    </Press>
  );
  return (
    <Screen key={title + stage} title={title}>
      {page.kind !== 'help' && (
        <View style={styles.tools}>
          <Press label={urgent[l]} style={styles.link} onPress={() => setPage({ kind: 'help' })}>
            <AppText variant="control" style={styles.action}>{urgent[l]}</AppText>
          </Press>
          {controls}
        </View>
      )}
      {page.kind === 'menu' && <>
        <AppText variant="lead">{prompts.start[l]}</AppText>
        <Button label={t('पहला उदाहरण देखें', 'पहिलं उदाहरण पाहा', 'Start with a refund')[l]} onPress={() => setPage(show(scenes[0]))} />
        {(Object.keys(groups) as Group[]).map(key => {
          const detail = scenes.filter(item => item.group === key).slice(0, 2).map(item => item.title[l]).join(' · ');
          return <Press key={key} label={groups[key][l] + '. ' + detail} style={styles.option}
            onPress={() => setPage({ kind: 'group', group: key })}>
            <AppText variant="lead">{groups[key][l]}</AppText>
            <AppText variant="small">{detail}</AppText>
          </Press>;
        })}
      </>}
      {page.kind === 'group' && <>
        {list.map(item => <Press key={item.id} label={item.title[l]} style={styles.option} onPress={() => setPage(show(item))}>
          <AppText variant="small">{channels[item.channel][l]}</AppText>
          <AppText variant="lead">{item.title[l]}</AppText>
        </Press>)}
        <Button secondary label={topics[l]} onPress={menu} />
      </>}
      {scene && stage && <>
        <View style={styles.example}>
          <AppText variant="small">{practice[l]} · {channels[scene.channel][l]}</AppText>
          <AppText variant="lead">“{scene.message[l]}”</AppText>
        </View>
        {stage === 'message' ? <>
          <AppText variant="control">{question[l]}</AppText>
          {actionsFor(scene).map(action => (
            <Button key={action.stage} secondary label={action.label[l]}
              onPress={() => setPage(show(scene, action.stage))} />
          ))}
          <Button secondary label={clue[l]} onPress={() => setPage(show(scene, 'hint'))} />
        </> : <>
          <View accessibilityLiveRegion="polite" style={styles.guide}>
            <AppText variant="control">{stage === 'hint' ? clue[l] : prompts[stage][l]}</AppText>
            <AppText variant="lead">{scene.lesson[l]}</AppText>
          </View>
          {stage === 'safe' ? (
            <Button label={following ? next[l] : topics[l]}
              onPress={() => following ? setPage(show(following)) : menu()} />
          ) : <>
            <Button label={scene.safe[l]} onPress={() => setPage(show(scene, 'safe'))} />
            <Button secondary label={again[l]} onPress={() => setPage(show(scene))} />
          </>}
        </>}
        <Button secondary label={groups[scene.group][l]} onPress={() => setPage({ kind: 'group', group: scene.group })} />
      </>}
      {page.kind === 'help' && <>
        <AppText variant="lead">{t('आप अकेले नहीं हैं। यहाँ अपनी जानकारी मत लिखिए।', 'तुम्ही एकटे नाही. इथे खासगी माहिती लिहू नका.', 'You’re not alone. Keep your details private here.')[l]}</AppText>
        <View style={styles.guide}>
          <AppText variant="display" selectable>1930</AppText>
          <AppText>{replies.realFraud[l]}</AppText>
          {controls}
        </View>
        <AppText>{t('अपने बैंक के ऐप या कार्ड पर दिए नंबर से संपर्क करें। ज़रूरत हो तो खाता या कार्ड सुरक्षित करवाएँ।',
          'बँकेच्या अ‍ॅपमधून किंवा कार्डवरच्या नंबरवरून संपर्क करा. गरज असल्यास खातं किंवा कार्ड सुरक्षित करून घ्या.',
          'Use your bank’s own app or the number on your card. Ask the bank to secure the affected account or card.')[l]}</AppText>
        <AppText variant="lead" selectable>cybercrime.gov.in</AppText>
        <AppText>{t('मैसेज और लेनदेन का नंबर संभालकर रखें। सरकारी पोर्टल पर शिकायत दर्ज करें।',
          'मेसेज आणि व्यवहार क्रमांक जपून ठेवा. सरकारी पोर्टलवर तक्रार नोंदवा.',
          'Keep messages and transaction references. File a report on the government portal.')[l]}</AppText>
        <Button secondary label={topics[l]} onPress={menu} />
      </>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tools: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.sm },
  link: { justifyContent: 'center', minHeight: layout.touch },
  action: { color: colors.action, textDecorationLine: 'underline' },
  option: { padding: spacing.lg, borderRadius: radius.card, backgroundColor: colors.page, gap: spacing.xs },
  example: { padding: spacing.lg, borderRadius: radius.card, backgroundColor: colors.page, gap: spacing.md },
  guide: { padding: spacing.lg, borderRadius: radius.card, backgroundColor: colors.actionSoft, gap: spacing.md },
});
