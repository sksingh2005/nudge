import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAudioRecorder } from 'expo-audio';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, View } from 'react-native';

import { closeMicrophone, dropRecording, openMicrophone, permission, questionRecording } from '@/audio/microphone';
import { forgetRecording, readRecording } from '@/audio/sound-file';
import { stopSpeaking } from '@/audio/voice';
import { post } from '@/companion/ask-companion';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import type { Language } from '@/i18n/strings';
import { findRecipe } from '@/recipe';
import { generatedCab } from '@/recipe/lesson';
import { words as t } from '@/recipe/pay-home';
import { spacing } from '@/theme';

const lastCab = 'last-practice-cab';
const labels = {
  idle: t('बोलकर अभ्यास चुनें', 'बोलून सराव निवडा', 'Choose by voice'),
  opening: t('एक पल…', 'एक क्षण…', 'One moment…'),
  listening: t('बोल लिया', 'बोलून झालं', 'Done speaking'),
  checking: t('सुन रही हूँ…', 'ऐकतेय…', 'Checking…'),
  confirm: t('हाँ, यही सीखना है', 'हो, हेच शिकायचंय', 'Yes, practise this'),
  error: t('फिर बोलें', 'पुन्हा बोला', 'Try speaking again'),
};

export function VoiceLesson({ language: l }: { language: Language }) {
  const recorder = useAudioRecorder(questionRecording);
  const router = useRouter();
  const [phase, setPhase] = useState<keyof typeof labels>('idle');
  const [heard, setHeard] = useState('');
  const [last, setLast] = useState('');
  const controller = useRef<AbortController | null>(null);
  const recording = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    AsyncStorage.getItem(lastCab).then(id => { if (id && generatedCab(id)) setLast(id); }).catch(() => {});
  }, []);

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
      const result = JSON.parse(new TextDecoder().decode(body));
      if (result.id === 'help') return router.navigate('/safety?help=1');
      if (confirmed && result.id === 'safety') return router.navigate('/safety');
      if (!confirmed && result.heard) {
        setHeard(result.heard);
        setPhase('confirm');
        return;
      }
      if (!confirmed || typeof result.id !== 'string' || !findRecipe(result.id)) throw Error();
      if (generatedCab(result.id)) {
        setLast(result.id);
        await AsyncStorage.setItem(lastCab, result.id).catch(() => {});
      }
      if (!signal.aborted) router.navigate(`/practice/${result.id}`);
    } catch {
      if (!signal.aborted) { setHeard(''); setPhase('error'); }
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
      if (!signal.aborted) setPhase('error');
    }
  }

  return <View style={{ gap: spacing.sm }}>
    <AppText variant="small" accessibilityLiveRegion="polite">{phase === 'confirm' ? '“' + heard + '”' : phase === 'error'
      ? t('अभी अभ्यास नहीं मिला। नीचे से भी चुन सकते हैं।', 'आत्ता सराव मिळाला नाही. खालून निवडू शकता.', 'I couldn’t open that lesson. You can also choose one below.')[l]
      : t('जैसे, “कैब बुक करना है।” निजी जानकारी मत बताइए। आवाज़ सरवम को जाएगी।',
        'उदा. “कॅब बुक करायची आहे.” खाजगी माहिती सांगू नका. आवाज सरवमकडे जाईल.',
        'Try “Book a cab”. Audio goes to Sarvam. Leave out personal details.')[l]}</AppText>
    <Button secondary label={labels[phase][l]} onPress={act} disabled={phase === 'checking' || phase === 'opening'} />
    {phase !== 'idle' && phase !== 'error' && <Button secondary label={t('रहने दें', 'राहू द्या', 'Cancel')[l]} onPress={reset} />}
    {last && phase === 'idle' && <Button secondary label={t('पिछली कैब का अभ्यास', 'मागचा कॅब सराव', 'Reopen last cab lesson')[l]}
      onPress={() => router.navigate(`/practice/${last}`)} />}
  </View>;
}
