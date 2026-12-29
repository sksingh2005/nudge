import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAudioRecorder } from 'expo-audio';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { SymbolView } from 'expo-symbols';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppState, Modal, ScrollView, StyleSheet, View } from 'react-native';

import { closeMicrophone, dropRecording, openMicrophone, permission, questionRecording } from '@/audio/microphone';
import { forgetRecording, readRecording } from '@/audio/sound-file';
import { stopSpeaking } from '@/audio/voice';
import { post } from '@/companion/ask-companion';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import type { Language } from '@/i18n/strings';
import { voiceResult } from './voice-result';
import { generatedCab } from '@/recipe/lesson';
import { words as t } from '@/recipe/pay-home';
import { Press } from '@/components/press';
import { tapHaptic } from '@/haptics';
import { isWeb } from '@/home-route';
import { useStrings } from '@/i18n/language';
import { colors, layout, radius, spacing } from '@/theme';

import { lastCabKey } from './return-visit';
const labels = {
  idle: t('बोलकर अभ्यास चुनें', 'बोलून सराव निवडा', 'Choose by voice'),
  opening: t('एक पल…', 'एक क्षण…', 'One moment…'),
  listening: t('बोल लिया', 'बोलून झालं', 'Done speaking'),
  checking: t('सुन रही हूँ…', 'ऐकतेय…', 'Checking…'),
  confirm: t('हाँ, यही सीखना है', 'हो, हेच शिकायचंय', 'Yes, practise this'),
  error: t('फिर बोलें', 'पुन्हा बोला', 'Try speaking again'),
};

const problems = {
  mic: t('माइक नहीं खुला। सूची से भी चुन सकते हैं।', 'माइक सुरू झाला नाही. यादीतूनही निवडता येईल.', 'The microphone is unavailable. You can choose from the list.'),
  unclear: t('फिर से बोलिए, जैसे “बस का टिकट”।', 'पुन्हा सांगा, जसं “बसचं तिकीट”.', 'Try saying a few words, like “bus ticket”.'),
  missing: t('यह अभ्यास नहीं मिला। कुछ और बोलें या सूची से चुनें।', 'हा सराव सापडला नाही. दुसरं काही सांगा किंवा यादीतून निवडा.', 'I couldn’t find that lesson. Try different words or choose from the list.'),
  offline: t('अभी आवाज़ से ढूँढ नहीं पाए। सूची से चुनें।', 'आत्ता आवाजाने शोधता आलं नाही. यादीतून निवडा.', 'Voice search isn’t working right now. You can still choose from the list.'),
};

export function VoiceLesson({ language: l, large, compact, onBrowse }: {
  language: Language; large: boolean; compact: boolean; onBrowse: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const insets = useSafeAreaInsets();
  const strings = useStrings();
  const recorder = useAudioRecorder(questionRecording);
  const router = useRouter();
  const [phase, setPhase] = useState<keyof typeof labels>('idle');
  const [heard, setHeard] = useState('');
  const [problem, setProblem] = useState<keyof typeof problems>('unclear');
  const controller = useRef<AbortController | null>(null);
  const recording = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function fail(reason: keyof typeof problems) {
    setHeard('');
    setProblem(reason);
    setPhase('error');
  }

  const reset = useCallback(() => {
    controller.current?.abort();
    controller.current = null;
    clearTimeout(timer.current);
    if (recording.current) void dropRecording(recorder);
    recording.current = false;
    setVisible(false);
    setPhase('idle');
    setHeard('');
  }, [recorder]);

  useFocusEffect(useCallback(() => {
    const sub = AppState.addEventListener('change', state => {
      if (state === 'background') reset();
    });
    return () => { sub.remove(); reset(); };
  }, [reset]));

  async function send(signal: AbortSignal, confirmed?: string) {
    if (signal.aborted || (!confirmed && !recording.current)) return;
    clearTimeout(timer.current);
    recording.current = false;
    setPhase('checking');
    let uri: string | null = null;
    try {
      const form = new FormData();
      form.append('language', l);
      if (confirmed) form.append('confirmed', confirmed);
      else {
        uri = await closeMicrophone(recorder);
        if (!uri || signal.aborted) throw Error();
        form.append('audio', await readRecording(uri), 'lesson');
      }
      const { body } = await post('/api/recipe', form, signal, 15000);
      if (signal.aborted) return;
      const result = voiceResult(JSON.parse(new TextDecoder().decode(body)), !!confirmed);
      if (result.kind === 'help') return router.navigate('/safety?help=1');
      if (result.kind === 'safety') return router.navigate('/safety');
      if (result.kind === 'confirm') {
        setHeard(result.heard);
        setPhase('confirm');
        return;
      }
      if (result.kind !== 'lesson') return fail(result.kind);
      if (generatedCab(result.id)) {
        await AsyncStorage.setItem(lastCabKey, result.id).catch(() => {});
      }
      if (!signal.aborted) router.navigate(`/practice/${result.id}`);
    } catch {
      if (!signal.aborted) fail('offline');
    } finally {
      if (uri) forgetRecording(uri);
    }
  }

  async function act() {
    if (phase === 'listening' && controller.current) return send(controller.current.signal);
    if (phase === 'confirm' && controller.current) return send(controller.current.signal, heard);
    if (phase !== 'idle' && phase !== 'error') return;
    controller.current?.abort();
    controller.current = new AbortController();
    const { signal } = controller.current;
    stopSpeaking();
    setPhase('opening');
    try {
      if (!(await permission(true))) throw Error();
      if (signal.aborted) return;
      await openMicrophone(recorder);
      if (signal.aborted) return await dropRecording(recorder);
      recorder.record();
      recording.current = true;
      setPhase('listening');
      timer.current = setTimeout(() => void send(signal), 9000);
    } catch {
      if (!signal.aborted) fail('mic');
    }
  }

  const idle = phase === 'idle';
  return (
    <>
      <Press label={labels.idle[l]} style={styles.voice} onPress={() => {
        tapHaptic();
        setVisible(true);
      }}>
        <View style={styles.mic}>
          <SymbolView aria-hidden name={{ ios: 'mic', android: 'mic', web: 'mic' }}
            size={layout.pictogram} tintColor={colors.ink} />
        </View>
        <View style={styles.words}>
          <AppText variant={large && !compact ? 'title' : 'lead'} style={styles.title}
            maxFontSizeMultiplier={layout.pinnedTextScale}>{labels.idle[l]}</AppText>
          {!large && !compact && <AppText variant="small" style={styles.hint}
            maxFontSizeMultiplier={layout.pinnedTextScale}>{strings.voiceExample}</AppText>}
        </View>
        {isWeb && !large && !compact && <SymbolView aria-hidden name={{ ios: 'waveform', android: 'graphic_eq', web: 'graphic_eq' }}
          size={layout.pictogram} tintColor={colors.voiceHint} />}
      </Press>
      <Modal visible={visible} transparent onRequestClose={reset}>
        <View style={[styles.backdrop, { paddingTop: insets.top }]}>
          <ScrollView style={styles.sheet} contentContainerStyle={[styles.panel,
            { paddingBottom: insets.bottom + spacing.lg }]}>
            <AppText variant="title" accessibilityRole="header">{labels.idle[l]}</AppText>
            <AppText accessibilityLiveRegion="polite">
              {phase === 'confirm' ? '“' + heard + '”' : phase === 'error' ? problems[problem][l]
                : phase === 'listening' ? strings.voiceExample
                : t('जैसे, “कैब बुक करना है।” निजी जानकारी मत बताइए। आवाज़ सरवम को जाएगी।',
                  'उदा. “कॅब बुक करायची आहे.” खाजगी माहिती सांगू नका. आवाज सरवमकडे जाईल.',
                  'Try “Book a cab”. Audio goes to Sarvam. Leave out personal details.')[l]}
            </AppText>
            <Button label={idle ? strings.beginVoice : labels[phase][l]} onPress={act}
              disabled={phase === 'checking' || phase === 'opening'} />
            {phase === 'error' && <Button secondary
              label={t('सूची से चुनें', 'यादीतून निवडा', 'Choose from the list')[l]}
              onPress={() => { reset(); onBrowse(); }} />}
            <Button secondary label={idle ? strings.voiceClose : t('रहने दें', 'राहू द्या', 'Cancel')[l]} onPress={reset} />
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  voice: {
    width: '100%', maxWidth: layout.homeWidth, flexDirection: 'row', alignItems: 'center',
    gap: spacing.md, padding: spacing.md, marginVertical: spacing.sm,
    borderRadius: radius.lesson, backgroundColor: colors.voice,
  },
  mic: {
    width: layout.touch, height: layout.touch, borderRadius: radius.full,
    alignItems: 'center', justifyContent: 'center', backgroundColor: colors.companion,
  },
  words: { flex: 1 },
  title: { color: colors.onAction },
  hint: { color: colors.voiceHint },
  backdrop: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: colors.scrim },
  sheet: {
    width: '100%', maxWidth: layout.homeWidth, flexGrow: 0, backgroundColor: colors.paper,
    borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet,
  },
  panel: { gap: spacing.md, padding: spacing.xl },
});
