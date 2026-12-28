import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAudioRecorder } from 'expo-audio';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { SymbolView } from 'expo-symbols';
import { AppState, StyleSheet, View } from 'react-native';

import { closeMicrophone, dropRecording, openMicrophone, permission, questionRecording } from '@/audio/microphone';
import { forgetRecording, readRecording } from '@/audio/sound-file';
import { stopSpeaking } from '@/audio/voice';
import { post } from '@/companion/ask-companion';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Press } from '@/components/press';
import type { Language } from '@/i18n/strings';
import { voiceResult } from './voice-result';
import { generatedCab } from '@/recipe/lesson';
import { words as t } from '@/recipe/pay-home';
import { colors, layout, radius, spacing } from '@/theme';

import { lastCabKey } from './return-visit';
const labels = {
  idle: t('यहाँ दबाकर बताइए, क्या सीखना है', 'इथे दाबून सांगा, काय शिकायचं आहे', 'Tap and say what you want to learn'),
  opening: t('एक पल…', 'एक क्षण…', 'One moment…'),
  listening: t('बोल लिया', 'बोलून झालं', 'Done speaking'),
  checking: t('एक पल…', 'एक क्षण…', 'One moment…'),
  confirm: t('हाँ, यही सीखना है', 'हो, हेच शिकायचंय', 'Yes, practise this'),
  error: t('फिर बोलें', 'पुन्हा बोला', 'Try speaking again'),
};

const problems = {
  mic: t('माइक नहीं खुला। सूची से भी चुन सकते हैं।', 'माइक सुरू झाला नाही. यादीतूनही निवडता येईल.', 'The microphone is unavailable. You can choose from the list.'),
  unclear: t('फिर से बोलिए, जैसे “बस का टिकट”।', 'पुन्हा सांगा, जसं “बसचं तिकीट”.', 'Try saying a few words, like “bus ticket”.'),
  missing: t('यह अभ्यास नहीं मिला। कुछ और बोलें या सूची से चुनें।', 'हा सराव सापडला नाही. दुसरं काही सांगा किंवा यादीतून निवडा.', 'I couldn’t find that lesson. Try different words or choose from the list.'),
  offline: t('अभी आवाज़ से ढूँढ नहीं पाए। सूची से चुनें।', 'आत्ता आवाजाने शोधता आलं नाही. यादीतून निवडा.', 'Voice search isn’t working right now. You can still choose from the list.'),
};

export function VoiceLesson({ language: l, onBrowse, compact = false }: {
  language: Language; onBrowse: () => void; compact?: boolean;
}) {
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

  const prompt = compact
    ? t('अभ्यास ढूँढने के लिए दबाकर बोलें', 'सराव शोधण्यासाठी दाबून बोला', 'Tap to find a lesson by voice')[l]
    : labels.idle[l];
  return <View style={{ gap: spacing.sm }}>
    {phase === 'idle' ? (
      <Press label={prompt + '. ' + privacy[l]} onPress={act} style={[styles.voice, compact && styles.compact]}>
        <View style={[styles.mic, compact && styles.smallMic]}>
          <SymbolView aria-hidden name={{ ios: 'mic.fill', android: 'mic', web: 'mic' }} size={layout.pictogram} tintColor={colors.ink} />
        </View>
        <View style={styles.text}>
          <AppText variant="control">{prompt}</AppText>
          <AppText variant="small">{privacy[l]}</AppText>
        </View>
      </Press>
    ) : <>
      <AppText variant="body" accessibilityLiveRegion="polite">
        {phase === 'confirm' ? '“' + heard + '”' : phase === 'error' ? problems[problem][l] :
          phase === 'listening' ? t('अब बोलिए, जैसे “बिजली का बिल भरना है”।', 'आता बोला, जसं “वीज बिल भरायचं आहे”.',
            'I’m listening. Try “I want to pay my electricity bill.”')[l] : labels[phase][l]}
      </AppText>
      {phase !== 'checking' && phase !== 'opening' && <Button label={labels[phase][l]} onPress={act} />}
      {phase === 'error'
        ? <Button secondary label={t('सूची से चुनें', 'यादीतून निवडा', 'Choose from the list')[l]}
            onPress={() => { reset(); onBrowse(); }} />
        : <Button secondary label={t('रहने दें', 'राहू द्या', 'Cancel')[l]} onPress={reset} />}
    </>}
  </View>;
}

const privacy = t('आवाज़ सरवम को जाएगी। निजी जानकारी न बोलें।',
  'आवाज सरवमकडे जाईल. वैयक्तिक माहिती सांगू नका.', 'Sarvam receives your audio. Leave out personal details.');

const styles = StyleSheet.create({
  voice: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.companionSoft,
    borderRadius: radius.card, padding: spacing.md },
  mic: { width: layout.mic, height: layout.mic, borderRadius: radius.full, alignItems: 'center',
    justifyContent: 'center', backgroundColor: colors.companion },
  text: { flex: 1 },
  compact: { padding: spacing.sm },
  smallMic: { width: layout.touch, height: layout.touch },
});
