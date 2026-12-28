import { SymbolView } from 'expo-symbols';
import { FareBreakdown } from './pay';
import { MapView } from './map-view';
import { words } from '@/recipe/pay-home';
import { useState } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';

import { useAccent } from '@/components/accent';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Pointed } from '@/components/highlight';
import { Press } from '@/components/press';
import { useStrings } from '@/i18n/language';
import { railStrings } from '@/i18n/strings';
import { describe } from '@/recipe/describe';
import { selectedRail } from '@/recipe/rail';
import type { ChooseStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { Highlight, StepScreen } from '@/screens/practice/step-screen';
import { colors, layout, radius, spacing, type } from '@/theme';

export function ChooseScreen({ step }: { step: ChooseStep }) {
  const t = useStrings();
  const accent = useAccent();
  const { attempt, session, caption, dispatch, language, activity } = usePractice();
  const maps = attempt.recipe.picture === 'maps';
  const passenger = attempt.recipe.id === 'train' && step.field === 'passenger';
  const travelSearch = step.field === 'station' || step.field === 'city';
  const payment = attempt.recipe.picture === 'upi';
  const { goOn } = usePracticeNav();
  const [query, setQuery] = useState('');
  const rail = railStrings[language];
  const search = step.search?.[language];
  const matches = query.trim().toLocaleLowerCase().normalize('NFC');
  const target = caption?.highlight?.field === step.field ? caption.highlight.value : undefined;
  const options = step.options.filter(option => option.id === target || [
    ...Object.values(option.label), option.detail?.[language], option.code, ...(option.aliases ?? []),
  ].some(term => term?.toLocaleLowerCase().normalize('NFC').includes(matches)));
  const picked = session.choices[step.field];
  const route = attempt.recipe.route;
  const booking = selectedRail(attempt, session.choices);
  function choose(value: string) {
    Keyboard.dismiss();
    if (search) setQuery('');
    dispatch({ type: 'choose', field: step.field, value });
  }
  const subtitle = search && !maps ? [t.origin + ' ' + route.from[language], route.fromCode].filter(Boolean).join(' · ') : booking &&
    `${booking.train.name[language]} · ${booking.travelClass.label[language]}`;

  return (
    <StepScreen
      id={step.id}
      title={step.title[language]}
      subtitle={subtitle}
      footer={
        <Pointed at="done">
          <Button label={step.next?.[language] ?? t.goOn} disabled={picked === undefined || ((maps || travelSearch) && !!matches && !options.some(o => o.id === picked))} onPress={() => goOn(step.id)} />
        </Pointed>
      }>
      {attempt.recipe.picture === 'cab' && step.id !== 'destination' && (
        <View style={styles.journey}>
          {['pickup', 'destination', 'ride'].map(field => {
            const value = session.choices[field];
            if (field === step.field || value === undefined) return null;
            return <View key={field} style={styles.stop}>
              <View style={[styles.dot, { backgroundColor: field === 'pickup' ? colors.action : colors.ink }]} />
              <AppText variant="control" style={styles.words}>{describe(field, value, attempt, language)}</AppText>
            </View>;
          })}
        </View>
      )}
      {search && (
        <View style={styles.search}>
          <TextInput
            accessibilityLabel={search}
            placeholder={search}
            placeholderTextColor={colors.muted}
            value={query}
            onChangeText={value => { activity(); setQuery(value); }}
            maxLength={60}
            autoCorrect={false}
            autoCapitalize="none"
            style={styles.input}
          />
          {!!query && <Press label={rail.clearSearch} style={styles.clear} onPress={() => setQuery('')}>
            <AppText variant="lead" aria-hidden>×</AppText>
          </Press>}
        </View>
      )}
      {maps && (!search || !matches) && ['pinDot', 'liveDot', 'stop', 'place', 'travel', 'navigate', 'turn'].includes(step.id) &&
        <MapView step={step} choose={choose} />}
      {step.sample && (
        <Pointed at="slip" corner={radius.card} style={styles.sample}>
          <AppText variant="small">{step.sample.label[language]}</AppText>
          <AppText variant="control">{step.sample.value[language]}</AppText>
        </Pointed>
      )}
      <Pointed at="choices" style={payment ? styles.payChoices : styles.choices}>
        {(!maps || !step.id.endsWith('Dot')) && <AppText variant="lead" accessibilityRole="header">{step.label[language]}</AppText>}
        {options.length === 0 && <AppText variant="small" aria-live="polite">{maps ? words('यह जगह नहीं मिली। खोज हटाकर फिर देखें।', 'हे ठिकाण सापडलं नाही. शोध पुसून पुन्हा पाहा.', 'No place found. Clear the search to try again.')[language] : step.field === 'city' ? words('शहर नहीं मिला', 'शहर सापडलं नाही', 'No matching city')[language] : rail.noStations}</AppText>}
        {options.map(option => (
          <Highlight key={option.id} on={target === option.id}>
            <Press
              accessibilityState={{ selected: option.id === picked }}
              label={[describe(step.field, option.id, attempt, language), option.code, option.detail?.[language]].filter(Boolean).join(', ')}
              selected={option.id === picked}
              style={[styles.option, payment && styles.payOption, picked === option.id && {
                borderColor: accent, backgroundColor: payment ? colors.paySoft : colors.actionSoft,
              }]}
              onPress={() => choose(option.id)}>
              {travelSearch && <SymbolView aria-hidden name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }} size={layout.icon} tintColor={colors.muted} />}
              {passenger && <View aria-hidden style={styles.avatar}>
                <AppText variant="lead" style={{ color: colors.rail }}>{option.label[language][0]}</AppText>
              </View>}
              <View style={styles.words}>
                <AppText variant="lead">{describe(step.field, option.id, attempt, language)}</AppText>
                {passenger && <AppText variant="small">{words('अभ्यास के यात्री', 'सरावातील प्रवासी', 'Practice passenger')[language]}</AppText>}
                {option.detail && <AppText variant="small">{option.detail[language]}</AppText>}
              </View>
              {option.code && <AppText variant="control" style={styles.code}>{option.code}</AppText>}
              <View aria-hidden style={[styles.radio, option.id === picked && { borderWidth: 6, borderColor: accent }]} />
            </Press>
          </Highlight>
        ))}
      </Pointed>
      {step.field === 'insurance' && <FareBreakdown />}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  avatar: { minWidth: layout.touch, minHeight: layout.touch, alignItems: 'center', justifyContent: 'center',
    borderRadius: radius.full, backgroundColor: colors.shopAccent },
  journey: { gap: spacing.md, padding: spacing.lg, backgroundColor: colors.card, borderRadius: radius.card },
  stop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  dot: { width: 12, height: 12, borderRadius: radius.full },
  search: {
    flexDirection: 'row', backgroundColor: colors.page, borderColor: colors.line,
    borderWidth: 1, borderRadius: radius.control, borderCurve: 'continuous',
  },
  input: { ...type.body, minHeight: layout.touch, flex: 1, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, minWidth: 0 },
  clear: { minWidth: layout.touch, minHeight: layout.touch, justifyContent: 'center', alignItems: 'center' },
  option: {
    flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md, minHeight: layout.touch,
    paddingHorizontal: spacing.sm, paddingVertical: spacing.md, backgroundColor: colors.card,
    borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line,
  },
  choices: { gap: spacing.md },
  payChoices: { gap: spacing.sm },
  sample: {
    gap: spacing.xs, padding: spacing.md, backgroundColor: colors.paySoft,
    borderRadius: radius.card, borderCurve: 'continuous',
  },
  payOption: {
    paddingHorizontal: spacing.md, borderWidth: 1, borderBottomWidth: 1,
    borderRadius: radius.card, borderCurve: 'continuous',
  },
  words: { flexGrow: 1, flexBasis: 100 },
  code: { color: colors.action },
  radio: { width: 20, height: 20, borderWidth: 1, borderColor: colors.line, borderRadius: radius.full },
});
