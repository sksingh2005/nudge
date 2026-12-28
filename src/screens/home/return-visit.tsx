import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useWelcome } from '@/audio/use-welcome';
import type { WelcomeId } from '@/companion/welcomes';
import { SayAgain } from '@/screens/practice/say-again';
import { forgetProgress, useMemory } from '@/companion/memory';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Press } from '@/components/press';
import { PressLink } from '@/components/press-link';
import type { Language } from '@/i18n/strings';
import { recipes } from '@/recipe';
import { words } from '@/recipe/pay-home';
import { colors, layout, radius, spacing } from '@/theme';

export function ReturnVisit({ language }: { language: Language }) {
  const memory = useMemory();
  const [confirm, setConfirm] = useState(false);
  const [failed, setFailed] = useState(false);
  const id = memory?.last;
  const visit = id && memory.progress[id]?.recent.at(-1);
  const forget = words('मेरी प्रगति मिटाएँ', 'माझी प्रगती पुसा', 'Forget my progress')[language];
  if (!visit && !memory?.slow) return null;
  const invitation = visit && (visit.independent ? 'returnSolo' : !visit.completed ? 'returnTry'
    : id === 'bus' ? 'returnBus' : 'returnDone');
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
        <>
          {id && invitation && (
            <Invitation id={id} language={language} welcome={invitation} slow={memory.slow} />
          )}
          <Press label={forget} onPress={() => setConfirm(true)} style={styles.forget}>
            <AppText variant="small">{forget}</AppText>
          </Press>
        </>
      )}
    </View>
  );
}

function Invitation({ id, language, welcome, slow }: {
  id: string; language: Language; welcome: WelcomeId; slow?: boolean;
}) {
  const { beat, sayAgain, canHear } = useWelcome(welcome, language, undefined, slow ? 0.8 : 1);
  const title = recipes[id].appName[language];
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
