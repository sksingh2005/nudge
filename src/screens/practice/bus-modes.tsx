import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { useMemory } from '@/companion/memory';
import { busJourney, cities, exploreId, nextBusTask, type City } from '@/recipe/bus-journeys';
import { fillGoal } from '@/recipe/describe';
import { words } from '@/recipe/pay-home';
import { nextLesson } from '@/session/memory';
import { colors, layout, radius, spacing } from '@/theme';
import { usePractice } from './provider';

const modes = [
  { level: 1, title: words('मुझे सिखाइए', 'मला शिकवा', 'Teach me'),
    detail: words('हम साथ में टिकट बनाएँगे।', 'आपण सोबत तिकीट काढूया.', 'We’ll book a ticket together.') },
  { level: 2, title: words('मुझे एक काम दीजिए', 'मला एक काम द्या', 'Give me a task'),
    detail: words('मैं कोशिश करूँगा। अंत में साथ जाँचेंगे।', 'मी प्रयत्न करेन. शेवटी सोबत तपासूया.', 'I’ll try a new journey. We’ll check it together.') },
  { level: 3, title: words('मुझे खुद चुनने दीजिए', 'मला स्वतः निवडू द्या', 'Let me explore'),
    detail: words('मैं रास्ता और तारीख खुद चुनूँगा।', 'मार्ग आणि तारीख मी निवडेन.', 'I’ll choose my own route and date.') },
] as const;

export function BusModes() {
  const { attempt, language, dispatch, checkout } = usePractice();
  const progress = useMemory()?.progress.bus;
  const journey = busJourney(attempt.variationId);
  const level = !journey ? 1 : 'weekday' in journey ? 2 : 3;
  const choose = (variation: string, support: 1 | 2 | 3) =>
    dispatch({ type: 'startNext', variation, support });

  function cityPicker(field: 'from' | 'to') {
    if (!journey) return null;
    const label = field === 'from' ? words('कहाँ से', 'कुठून', 'From') : words('कहाँ तक', 'कुठे', 'To');
    const other = field === 'from' ? 'to' : 'from';
    return <View style={styles.group}>
      <AppText variant="control">{label[language]}</AppText>
      <View style={styles.cities}>
        {(Object.keys(cities) as City[]).map(city => {
          const selected = city === journey[field];
          const name = cities[city][language];
          const opposite = city === journey[other] ? journey[field] : journey[other];
          return <Press key={city} label={label[language] + ' ' + name} selected={selected}
            style={[styles.city, selected && styles.selected]}
            onPress={() => choose(field === 'from' ? exploreId(city, opposite) : exploreId(opposite, city), 3)}>
            <AppText variant="control">{name}</AppText>
          </Press>;
        })}
      </View>
    </View>;
  }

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
        <AppText variant="body">{mode.detail[language]}</AppText>
      </Press>;
    })}
    {level === 3 ? <>{cityPicker('from')}{cityPicker('to')}</> :
      <AppText variant="control" accessibilityLiveRegion="polite">{fillGoal(attempt.recipe.goal.short, attempt, language)}</AppText>}
  </View>;
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  group: { gap: spacing.sm },
  option: { padding: spacing.md, borderRadius: radius.card, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { flex: 1 },
  radio: { width: 20, height: 20, borderRadius: radius.full, borderWidth: 2, borderColor: colors.action, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: radius.full, backgroundColor: colors.action },
  cities: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  city: { paddingHorizontal: spacing.md, minHeight: layout.touch, justifyContent: 'center', borderRadius: radius.control, borderWidth: 1, borderColor: colors.line },
  selected: { borderColor: colors.action, backgroundColor: colors.actionSoft },
});
