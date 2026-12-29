import { isWeb } from '@/home-route';
import { ForwardLabel } from '@/components/forward-label';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useWelcome } from '@/audio/use-welcome';
import { useMemory } from '@/companion/memory';
import { AppText } from '@/components/app-text';
import { Art } from '@/components/art';
import { Press } from '@/components/press';
import { TaskRow } from '@/components/task-row';
import { serviceList } from '@/components/service-list';
import { journey } from '@/i18n/journey';
import { strings, type Language } from '@/i18n/strings';
import { recipes } from '@/recipe';
import { doctorTitle, gasTitle } from '@/recipe/bookings';
import { cabTitle } from '@/recipe/cab';
import { mapDetail } from '@/recipe/maps';
import { tiles, words } from '@/recipe/pay-home';
import { SayAgain } from '@/screens/practice/say-again';
import { milestone, paths, suggestion, type Lesson } from '@/session/journey';
import { colors, layout, radius, spacing } from '@/theme';

const headings = {
  travel: words('सफ़र', 'प्रवास', 'Travel'),
  money: words('पैसे और बिल', 'पैसे आणि बिलं', 'Money and bills'),
  everyday: words('रोज़ के काम', 'रोजची कामं', 'Everyday needs'),
};

export function lessonTitles(l: Language) {
  const t = strings[l];
  return {
    bus: t.busTicket, train: t.trainTicket, maps: mapDetail[l], cab: cabTitle[l],
    'upi-balance': tiles.balance[l], 'upi-mobile': t.sendMoney + ' · ' + tiles.mobile[l],
    'upi-address': t.sendMoney + ' · ' + tiles.address[l], 'upi-bank': t.sendMoney + ' · ' + tiles.bank[l],
    upi: t.upi,
    recharge: words('मोबाइल रिचार्ज करें', 'मोबाइल रिचार्ज करा', 'Recharge a mobile phone')[l],
    electricity: words('बिजली का बिल भरें', 'वीज बिल भरा', 'Pay an electricity bill')[l],
    shopping: t.shopOnline, food: t.food, doctor: doctorTitle[l], gas: gasTitle[l],
    'food-upi': words('खाना मँगाएँ और फ़ोन से पैसे दें', 'जेवण मागवा आणि फोनवरून पैसे द्या', 'Order food and pay by phone')[l],
  } satisfies Record<Lesson, string>;
}

export function LearningPath({ language: l, openBasics }: { language: Language; openBasics: () => void }) {
  const memory = useMemory();
  if (!memory) return null;
  const next = suggestion(memory);
  const titles = lessonTitles(l);
  const groups = (Object.keys(paths) as (keyof typeof paths)[]).sort((a,b) =>
    Number(paths[b].some(id => id === next)) - Number(paths[a].some(id => id === next)));
  return <>
    {isWeb && <AppText variant="title" accessibilityRole="header">{journey.path[l]}</AppText>}
    <AppText>{journey.anywhere[l]}</AppText>
    <Press label={journey.basics[l]} onPress={openBasics} style={styles.lesson}>
      <ForwardLabel>{journey.basics[l]}</ForwardLabel>
    </Press>
    {groups.map(group => <View key={group} style={styles.group}>
      <AppText variant="lead" accessibilityRole="header">{headings[group][l]}</AppText>
      <View style={serviceList.group}>
        {paths[group].map(id => {
          const status = milestone(memory, id);
          const detail = [status && journey[status][l], id === next && journey.next[l]].filter(Boolean).join(' · ');
          return <TaskRow key={id} href={`/practice/${id}`} title={titles[id]} picture={recipes[id].picture} detail={detail || undefined} />;
        })}
      </View>
    </View>)}
  </>;
}

export function TapPractice({ language: l }: { language: Language }) {
  const [choice, setChoice] = useState<'bus' | 'train'>();
  const [changed, setChanged] = useState(false);
  const slow = useMemory()?.slow;
  const { beat, sayAgain } = useWelcome(changed ? 'changed' : choice ? 'switch' : 'tap', l, undefined, slow ? 0.8 : 1);
  const t = strings[l];
  return <>
    {isWeb && <AppText variant="title" accessibilityRole="header">{journey.basics[l]}</AppText>}
    <View style={styles.lesson}>
      <AppText variant="lead" accessibilityLiveRegion="polite">{beat.text}</AppText>
      <SayAgain onPress={sayAgain} />
    </View>
    {(['bus', 'train'] as const).map(id => <Press key={id} label={t[id]} selected={choice === id}
      accessibilityState={{ selected: choice === id }} style={[styles.choice, choice === id && styles.selected]}
      onPress={() => { if (choice && choice !== id) setChanged(true); setChoice(id); }}>
      <Art picture={id} size={layout.compactArt} />
      <AppText variant="title" style={styles.name}>{t[id]}</AppText>
      {choice === id && <AppText variant="title" style={styles.action}>✓</AppText>}
    </Press>)}
    {changed && choice && <TaskRow href={`/practice/${choice}`} picture={choice}
      title={choice === 'bus' ? t.busTicket : t.trainTicket} detail={t.start} />}
  </>;
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm, marginTop: spacing.sm },
  lesson: { padding: spacing.lg, borderRadius: radius.card, backgroundColor: colors.companionSoft, gap: spacing.sm },
  action: { color: colors.action },
  choice: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.card,
    borderWidth: 2, borderColor: colors.line, backgroundColor: colors.card },
  selected: { borderColor: colors.action, backgroundColor: colors.actionSoft },
  name: { flex: 1 },
});
