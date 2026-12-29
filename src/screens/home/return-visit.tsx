import { journey } from '@/i18n/journey';
import { suggestion } from '@/session/journey';
import { lessonTitles } from './journey';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useWelcome } from '@/audio/use-welcome';
import { returnGreeting, type WelcomeId } from '@/companion/welcomes';
import { SayAgain } from '@/screens/practice/say-again';
import { forgetProgress, useMemory } from '@/companion/memory';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Press } from '@/components/press';
import { PressLink } from '@/components/press-link';
import type { Language } from '@/i18n/strings';
import { recipes } from '@/recipe';
import { generatedCab } from '@/recipe/lesson';
import { TaskRow } from '@/components/task-row';
import { words } from '@/recipe/pay-home';
import { colors, layout, radius, spacing } from '@/theme';

export const lastCabKey = 'last-practice-cab';

export function SavedCab({ language }: { language: Language }) {
  const [last, setLast] = useState<string>();
  useFocusEffect(useCallback(() => {
    let active = true;
    AsyncStorage.getItem(lastCabKey).then(id => {
      if (active) setLast(id && generatedCab(id) ? id : undefined);
    }).catch(() => {});
    return () => { active = false; };
  }, []));
  if (!last) return null;
  return <TaskRow picture="cab" href={`/practice/${last}`}
    title={words('पिछली कैब का अभ्यास', 'मागचा कॅब सराव', 'Reopen last cab lesson')[language]} />;
}

export function ReturnVisit({ language }: { language: Language }) {
  const memory = useMemory();
  const id = memory?.last;
  const visit = id && memory.progress[id]?.recent.at(-1);
  const invitation = id && visit && returnGreeting(id, visit);
  if (!memory) return null;
  const next = suggestion(memory);
  const title = lessonTitles(language)[next];
  const prompt = id ? journey.next[language] : journey.together[language];
  return (
    <View style={styles.card}>
      {id && invitation && <Invitation id={id} language={language} welcome={invitation} slow={memory.slow} />}
      {id !== next && <PressLink haptic href={`/practice/${next}`} label={prompt + '. ' + title} style={styles.link}>
        <AppText variant="body">{prompt}</AppText>
        <AppText variant="lead" style={styles.action}>{title} →</AppText>
      </PressLink>}
    </View>
  );
}

export function ProgressSettings({ language }: { language: Language }) {
  const memory = useMemory();
  const [confirm, setConfirm] = useState(false);
  const [failed, setFailed] = useState(false);
  const forget = words('मेरी प्रगति मिटाएँ', 'माझी प्रगती पुसा', 'Forget my progress')[language];
  if (!memory?.last && !memory?.slow) return null;
  return (
    <View style={styles.card}>
      {confirm ? (
        <>
          <AppText variant="body">{words('इस फ़ोन से अभ्यास की यादें और बोलने की रफ़्तार मिटाएँ?', 'या फोनवरचा सरावाचा इतिहास आणि बोलण्याचा वेग विसरू का?', 'Clear practice progress and speech speed on this device?')[language]}</AppText>
          {failed && <AppText variant="small">{words('मिटा नहीं पाए। फिर कोशिश करें।', 'पुसता आलं नाही. पुन्हा प्रयत्न करा.', 'Couldn’t clear progress. Try again.')[language]}</AppText>}
          <Button label={words('रहने दें', 'राहू द्या', 'Keep it')[language]} onPress={() => setConfirm(false)} />
          <Button secondary label={forget} onPress={async () => {
            const cleared = await forgetProgress();
            setFailed(!cleared);
            setConfirm(!cleared);
          }} />
        </>
      ) : (
        <Press label={forget} onPress={() => setConfirm(true)} style={styles.forget}>
          <AppText variant="small">{forget}</AppText>
        </Press>
      )}
    </View>
  );
}

function Invitation({ id, language, welcome, slow }: {
  id: string; language: Language; welcome: WelcomeId; slow?: boolean;
}) {
  const { beat, sayAgain, canHear } = useWelcome(welcome, language, undefined, slow ? 0.8 : 1);
  const titles = lessonTitles(language);
  const title = Object.hasOwn(titles, id) ? titles[id as keyof typeof titles] : recipes[id].appName[language];
  return (
    <>
      <PressLink href={`/practice/${id}`} label={title + '. ' + beat.text} style={styles.link}>
        <AppText variant="lead">{title}</AppText>
        <AppText variant="body">{beat.text}</AppText>
        <AppText variant="control" style={styles.action}>{words('फिर से करें', 'पुन्हा करा', 'Practise again')[language]} →</AppText>
      </PressLink>
      {canHear && <SayAgain onPress={sayAgain} />}
    </>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.actionSoft, borderRadius: radius.card, padding: spacing.md, gap: spacing.xs },
  link: { gap: spacing.xs, minHeight: layout.touch },
  action: { color: colors.action },
  forget: { minHeight: layout.touch, justifyContent: 'center' },
});
