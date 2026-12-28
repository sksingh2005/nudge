import { useState } from 'react';
import { busLessons } from '@/recipe/bus-lessons';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { useMemory } from '@/companion/memory';
import { busJourney, exploreId, nextBusTask } from '@/recipe/bus-journeys';
import { fillGoal } from '@/recipe/describe';
import { words } from '@/recipe/pay-home';
import { nextLesson } from '@/session/memory';
import { colors, layout, radius, spacing } from '@/theme';
import { usePractice } from './provider';

const modes = [
  { level: 1, title: words('मुझे सिखाइए', 'मला शिकवा', 'Teach me'),
    detail: words('पहली बार? साथ में टिकट बनाएँगे।', 'पहिल्यांदाच? सोबत तिकीट काढूया.', 'First time? We’ll book together.') },
  { level: 2, title: words('मुझे एक काम दीजिए', 'मला एक काम द्या', 'Give me a task'),
    detail: words('मैं कोशिश करूँगा। अंत में साथ जाँचेंगे।', 'मी प्रयत्न करेन. शेवटी सोबत तपासूया.', 'I’ll try a new journey. We’ll check it together.') },
  { level: 3, title: words('मुझे खुद चुनने दीजिए', 'मला स्वतः निवडू द्या', 'Let me explore'),
    detail: words('मैं रास्ता और तारीख खुद चुनूँगा।', 'मार्ग आणि तारीख मी निवडेन.', 'I’ll choose my own route and date.') },
] as const;

export function BusModes() {
  const { attempt, language, dispatch, checkout } = usePractice();
  const progress = useMemory()?.progress.bus;
  const [showLessons, setShowLessons] = useState(false);
  const optional = Object.hasOwn(busLessons, attempt.variationId);
  const journey = busJourney(attempt.variationId);
  const level = !journey ? 1 : 'weekday' in journey ? 2 : 3;
  const choose = (variation: string, support: 1 | 2 | 3) =>
    dispatch({ type: 'startNext', variation, support });

  return <View style={styles.list}>
    <AppText variant="lead" accessibilityRole="header">
      {words('कैसे अभ्यास करना चाहेंगे?', 'सराव कसा करायचा आहे?', 'How would you like to practise?')[language]}
    </AppText>
    {modes.map(mode => {
      const selected = mode.level === level;
      const title = mode.title[language];
      return <Press key={mode.level} label={title + '. ' + mode.detail[language]} selected={selected}
        disabled={!checkout.loaded} testID={'bus-mode-' + mode.level}
        style={[styles.option, selected && styles.selected]}
        onPress={() => choose(mode.level === 1 ? nextLesson(attempt.base, progress) :
          mode.level === 2 ? nextBusTask(progress?.recent) : level === 3 ? attempt.variationId : exploreId('delhi', 'jaipur'), mode.level)}>
        <View style={styles.row}>
          <View style={styles.radio}>{selected && <View style={styles.dot} />}</View>
          <AppText variant="lead" style={styles.title}>{title}</AppText>
        </View>
        <AppText variant="small">{mode.detail[language]}</AppText>
      </Press>;
    })}
    <AppText variant="control" accessibilityLiveRegion="polite">{fillGoal(attempt.recipe.goal.short, attempt, language)}</AppText>
    {level === 1 && <>
      <Press label={words('और अभ्यास', 'आणखी सराव', 'More practice')[language]}
        accessibilityState={{ expanded: showLessons || optional }} style={styles.more}
        onPress={() => {
          if (optional) choose('plain', 1);
          setShowLessons(!optional && !showLessons);
        }}>
        <AppText variant="control" style={styles.link}>
          {optional ? words('सामान्य यात्रा', 'नेहमीचा प्रवास', 'Standard journey')[language] :
            words('और अभ्यास', 'आणखी सराव', 'More practice')[language]} {optional || showLessons ? '−' : '+'}
        </AppText>
      </Press>
      {(optional || showLessons) && Object.entries(busLessons).map(([id, label]) =>
        <Press key={id} label={label[language]} selected={attempt.variationId === id}
          style={[styles.more, attempt.variationId === id && styles.selected]} onPress={() => choose(id, 1)}>
          <AppText variant="control">{attempt.variationId === id ? '✓ ' : ''}{label[language]}</AppText>
        </Press>)}
    </>}
  </View>;
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },

  option: { padding: spacing.md, borderBottomWidth: 1, borderColor: colors.line, backgroundColor: colors.card },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { flex: 1 },
  radio: { width: 20, height: 20, borderRadius: radius.full, borderWidth: 2, borderColor: colors.action, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: radius.full, backgroundColor: colors.action },
  more: { minHeight: layout.touch, justifyContent: 'center', paddingHorizontal: spacing.sm },
  link: { color: colors.action, textDecorationLine: 'underline' },
  selected: { borderColor: colors.action, backgroundColor: colors.actionSoft },
});
