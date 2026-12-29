import { useState } from 'react';
import { strings } from '@/i18n/strings';
import { busLessons } from '@/recipe/bus-lessons';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { useMemory } from '@/companion/memory';
import { busJourney, exploreId, nextBusTask } from '@/recipe/bus-journeys';
import { words } from '@/recipe/pay-home';
import { nextLesson } from '@/session/memory';
import { colors, layout, radius, spacing } from '@/theme';
import { usePractice } from './provider';

const modes = [
  {
    level: 1,
    title: words('मुझे सिखाइए', 'मला शिकवा', 'Teach me'),
    detail: words(
      'पहली बार? साथ में टिकट बनाएँगे।',
      'पहिल्यांदाच? सोबत तिकीट काढूया.',
      'First time? We’ll book together.',
    ),
  },
  {
    level: 2,
    title: words('मुझे एक काम दीजिए', 'मला एक काम द्या', 'Give me a task'),
    detail: words(
      'मैं कोशिश करूँगा। अंत में साथ जाँचेंगे।',
      'मी प्रयत्न करेन. शेवटी सोबत तपासूया.',
      'I’ll try a new journey. We’ll check it together.',
    ),
  },
  {
    level: 3,
    title: words('मुझे खुद चुनने दीजिए', 'मला स्वतः निवडू द्या', 'Let me explore'),
    detail: words(
      'मैं रास्ता और तारीख खुद चुनूँगा।',
      'मार्ग आणि तारीख मी निवडेन.',
      'I’ll choose my own route and date.',
    ),
  },
] as const;

export function BusModes() {
  const { attempt, language, dispatch, checkout, support, changeSupport } = usePractice();
  const progress = useMemory()?.progress.bus;
  const [showLessons, setShowLessons] = useState(false);
  const optional = Object.hasOwn(busLessons, attempt.variationId);
  const journey = busJourney(attempt.variationId);
  const level = !journey ? 1 : 'weekday' in journey ? 2 : 3;
  const alone = words('खुद करूँ', 'स्वतः', 'On my own')[language];
  const more = optional
    ? words('सामान्य यात्रा', 'नेहमीचा प्रवास', 'Standard journey')[language]
    : words('और अभ्यास', 'आणखी सराव', 'More practice')[language];
  const choose = (variation: string, support: 1 | 2 | 3) =>
    dispatch({ type: 'startNext', variation, support });

  return (
    <View style={styles.list}>
      <View style={styles.modes}>
        {modes.map((mode) => {
          const selected = mode.level === level;
          const title = mode.title[language];
          return (
            <Press
              key={mode.level}
              label={title + '. ' + mode.detail[language]}
              selected={selected}
              disabled={!checkout.loaded}
              testID={'bus-mode-' + mode.level}
              style={[styles.option, selected && { backgroundColor: colors.bus }]}
              onPress={() =>
                choose(
                  mode.level === 1
                    ? nextLesson(attempt.base, progress)
                    : mode.level === 2
                      ? nextBusTask(progress?.recent)
                      : level === 3
                        ? attempt.variationId
                        : exploreId('delhi', 'jaipur'),
                  mode.level,
                )
              }
            >
              <AppText
                variant="small"
                style={{ color: selected ? colors.card : colors.ink, textAlign: 'center' }}
              >
                {
                  [
                    words('साथ में', 'सोबत', 'Guided'),
                    words('नई यात्रा', 'नवा प्रवास', 'New trip'),
                    words('खुद चुनें', 'स्वतः निवडा', 'Explore'),
                  ][mode.level - 1][language]
                }
              </AppText>
            </Press>
          );
        })}
      </View>
      <AppText variant="small" accessibilityLiveRegion="polite">
        {level === 2 && support === 3 ? strings[language].tryAlone : modes[level - 1].detail[language]}
      </AppText>
      {level === 2 && (
        <Press label={alone} accessibilityRole="checkbox" aria-checked={support === 3}
          style={[styles.more, support === 3 && styles.selected]} onPress={() => changeSupport(support === 3 ? 2 : 3)}>
          <AppText variant="control">{support === 3 ? '☑' : '☐'} {alone}</AppText>
        </Press>
      )}
      {level === 1 && (
        <>
          <Press
            label={more}
            accessibilityState={{ expanded: showLessons || optional }}
            style={styles.more}
            onPress={() => {
              if (optional) choose('plain', 1);
              setShowLessons(!optional && !showLessons);
            }}
          >
            <AppText variant="control" style={styles.link}>
              {more} {optional || showLessons ? '−' : '+'}
            </AppText>
          </Press>
          {(optional || showLessons) &&
            Object.entries(busLessons).map(([id, label]) => (
              <Press
                key={id}
                label={label[language]}
                selected={attempt.variationId === id}
                style={[styles.more, attempt.variationId === id && styles.selected]}
                onPress={() => choose(id, 1)}
              >
                <AppText variant="control">
                  {attempt.variationId === id ? '✓ ' : ''}
                  {label[language]}
                </AppText>
              </Press>
            ))}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  modes: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  option: {
    flexBasis: 86,
    flexGrow: 1,
    justifyContent: 'center',
    minHeight: layout.touch,
    padding: spacing.xs,
    borderRadius: radius.control,
    backgroundColor: colors.page,
  },
  more: { minHeight: layout.touch, justifyContent: 'center', paddingHorizontal: spacing.sm },
  link: { color: colors.action, textDecorationLine: 'underline' },
  selected: { borderColor: colors.action, backgroundColor: colors.actionSoft },
});
