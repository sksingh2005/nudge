import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, StyleSheet, TextInput, View } from 'react-native';

import { TravelArt } from '@/components/travel-art';
import { words } from '@/recipe/pay-home';
import { busJourney, cities, exploreId, type City } from '@/recipe/bus-journeys';
import { Press } from '@/components/press';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { useStrings } from '@/i18n/language';
import { motion } from '@/motion';
import { addDays } from '@/recipe/attempt';
import { describeRoute, formatDate } from '@/recipe/describe';
import type { DateStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { StepScreen } from '@/screens/practice/step-screen';
import { DateRow } from '@/screens/practice/steps/date-row';
import { DateSheet } from '@/screens/practice/steps/date-sheet';
import { colors, layout, radius, spacing, type as typography } from '@/theme';

type Target = ComponentRef<typeof View>;

export function DateScreen({ step }: { step: DateStep }) {
  const t = useStrings();
  const { attempt, session, caption, nudges, dispatch, language } = usePractice();
  const { goOn, returnTo } = usePracticeNav();
  const route = describeRoute(attempt, session.choices, language);
  const explore = attempt.busMode === 'explore' ? busJourney(attempt.variationId) : undefined;
  const destination = attempt.recipe.route.destinationField;
  const swap = words('अदला-बदली', 'अदलाबदल', 'Swap')[language];
  const [editing, setEditing] = useState<'from' | 'to'>();
  const chosen = Number(session.choices[step.field] ?? 0);
  const wanted = Number(attempt.wants[step.field]);
  const { calendar } = session;
  const open = calendar !== undefined;
  const explained = attempt.recipe.rules.some(
    rule => rule.field === step.field && session.explained.includes(rule.mistakeId),
  );
  const target = chosen !== wanted && (explained || nudges === 2 || caption?.highlight?.field === step.field)
    ? wanted : undefined;
  const content = useRef<Target>(null);
  const trigger = useRef<Target>(null);
  const close = useRef<Target>(null);
  const restore = useRef(false);

  useEffect(() => {
    if (process.env.EXPO_OS === 'web' && content.current) {
      // aria-hidden alone leaves the controls behind the sheet in the tab order.
      (content.current as unknown as HTMLElement).inert = open;
    }
    if (!open && !restore.current) return;
    restore.current = open;
    // The entering animation briefly hides the sheet on web.
    const timer = setTimeout(() => {
      const control = open ? close.current : trigger.current;
      if (!control) return;
      if (process.env.EXPO_OS === 'web') control.focus();
      else AccessibilityInfo.sendAccessibilityEvent(control, 'focus');
    }, open ? motion.sheet : 0);
    return () => clearTimeout(timer);
  }, [open]);

  const choose = (value: number) => dispatch({ type: 'choose', field: step.field, value });
  const show = (month?: number) => dispatch({ type: 'calendar', month });

  return (
    <View style={styles.screen}>
      <View ref={content} style={styles.screen} aria-hidden={open} pointerEvents={open ? 'none' : 'auto'}>
        <StepScreen id={step.id} title={step.title[language]}
          footer={editing ? <Button secondary label={t.close} onPress={() => setEditing(undefined)} /> :
            <Button label={step.search[language]} onPress={() => goOn(step.id)} />}>
          <View style={styles.card}>
            <View style={styles.route}>
              <View style={styles.markers} aria-hidden>
                <View style={styles.dot} />
                <View style={styles.line} />
                <View style={styles.square} />
              </View>
              {explore ? <CityFields from={explore.from} to={explore.to} swap={swap} field={editing} setField={setEditing} /> :
              <View style={styles.screen}>
                <View style={styles.place}>
                  <AppText variant="small">{t.origin}</AppText>
                  <AppText variant="lead">{route.from}{route.fromCode && ` · ${route.fromCode}`}</AppText>
                </View>
                <View style={[styles.place, styles.destination]}>
                  <AppText variant="small">{t.destination}</AppText>
                  <AppText variant="lead">{route.to}{route.toCode && ` · ${route.toCode}`}</AppText>
                </View>
              </View>}
              {!explore && <View style={{ justifyContent: 'center' }}>
                {destination ? <Press label={t.destination + ', ' + t.change} onPress={() => returnTo(destination)} style={styles.change}>
                  <AppText variant="control" style={styles.link}>{t.change}</AppText>
                </Press> : <TravelArt rail={false} size={layout.compactArt} />}
              </View>}
            </View>
            {!editing && <View style={styles.date}>
              <AppText variant="small">{t.journeyDate}</AppText>
              <AppText variant="lead" aria-live="polite">{formatDate(addDays(attempt.today, chosen), language)}</AppText>
              <View style={styles.shortcuts}>
                {[t.today, words('कल', 'उद्या', 'Tomorrow')[language]].map((label, offset) => (
                  <Press key={offset} label={label} selected={chosen === offset}
                    style={[styles.quick, chosen === offset && styles.active]} onPress={() => choose(offset)}>
                    <AppText variant="control">{chosen === offset ? '✓ ' : ''}{label}</AppText>
                  </Press>
                ))}
              </View>
              <DateRow
                trigger={trigger}
                days={step.days}
                chosen={chosen}
                target={open ? undefined : target}
                choose={choose}
                open={month => show(month)}
              />
            </View>}
          </View>
        </StepScreen>
      </View>
      <DateSheet
        close={close}
        month={calendar}
        days={step.days}
        chosen={chosen}
        target={target}
        choose={choose}
        show={show}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  card: { gap: spacing.sm },
  route: {
    borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card, borderRadius: radius.control, flexDirection: 'row',
    borderCurve: 'continuous', paddingHorizontal: spacing.md, gap: spacing.md,
  },
  shortcuts: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginVertical: spacing.xs },
  quick: { minHeight: layout.touch, flexGrow: 1, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: spacing.sm, borderWidth: 1, borderRadius: radius.control, borderColor: colors.line },
  change: { minHeight: layout.touch, justifyContent: 'center', paddingHorizontal: spacing.xs },
  active: { backgroundColor: colors.voiceHint, borderColor: colors.action },
  link: { color: colors.action, textDecorationLine: 'underline' },
  search: { ...typography.body, minHeight: layout.touch, borderBottomWidth: 1, borderColor: colors.line },
  markers: { alignItems: 'center', paddingVertical: spacing.lg },
  dot: { width: 14, height: 14, borderWidth: 4, borderColor: colors.action, borderRadius: radius.full },
  line: { width: 2, flex: 1, backgroundColor: colors.action },
  square: { width: 14, height: 14, borderWidth: 4, borderColor: colors.action },
  place: { paddingVertical: spacing.xs, minHeight: layout.touch },
  destination: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  date: { gap: spacing.xs },
});

const states = {
  jaipur: words('राजस्थान', 'राजस्थान', 'Rajasthan'), ajmer: words('राजस्थान', 'राजस्थान', 'Rajasthan'),
  delhi: cities.delhi, agra: words('उत्तर प्रदेश', 'उत्तर प्रदेश', 'Uttar Pradesh'),
  lucknow: words('उत्तर प्रदेश', 'उत्तर प्रदेश', 'Uttar Pradesh'), rampur: words('उत्तर प्रदेश', 'उत्तर प्रदेश', 'Uttar Pradesh'),
};

function CityFields({ from, to, swap, field, setField }: {
  from: City; to: City; swap: string;
  field?: 'from' | 'to';
  setField: (field?: 'from' | 'to') => void;
}) {
  const { dispatch, language, activity } = usePractice();
  const t = useStrings();
  const [query, setQuery] = useState('');
  function change(a: City, b: City) {
    if (a !== from || b !== to) dispatch({ type: 'changeRoute', variation: exploreId(a, b) });
    setField(undefined);
    setQuery('');
  }
  const search = words('शहर या राज्य', 'शहर किंवा राज्य', 'City or state')[language];
  if (field) {
    const matches = (Object.keys(cities) as City[]).filter(key =>
      [...Object.values(cities[key]), ...Object.values(states[key])].some(value =>
        value.toLowerCase().includes(query.trim().toLowerCase())));
    return <View style={styles.screen}>
      <AppText variant="lead">{field === 'from' ? t.origin : t.destination}</AppText>
      <TextInput accessibilityLabel={search} placeholder={search} placeholderTextColor={colors.muted}
        value={query} onChangeText={value => { activity(); setQuery(value); }} style={styles.search} maxLength={50} />
      {!matches.length && <AppText>{words('शहर नहीं मिला', 'शहर सापडलं नाही', 'No matching city')[language]}</AppText>}
      {matches.map(key => {
        const selected = key === (field === 'from' ? from : to);
        return <Press key={key} label={cities[key][language] + ', ' + states[key][language]}
          style={[styles.place, styles.destination, selected && styles.active]} selected={selected}
          onPress={() => field === 'from' ? change(key, key === to ? from : to) : change(key === from ? to : from, key)}>
          <AppText variant="control">{selected ? '✓ ' : ''}{cities[key][language]}</AppText>
          <AppText variant="small">{states[key][language]}</AppText>
        </Press>;
      })}

    </View>;
  }
  return <View style={styles.screen}>
    {(['from', 'to'] as const).map(key => {
      const name = cities[key === 'from' ? from : to][language];
      const label = key === 'from' ? t.origin : t.destination;
      return <Press key={key} label={label + ', ' + name + ', ' + t.change} onPress={() => { setQuery(''); setField(key); }}
        style={[styles.place, key === 'to' && styles.destination]}>
        <AppText variant="small">{label}</AppText>
        <AppText variant="lead" style={styles.link}>{name}</AppText>
      </Press>;
    })}
    <Press label={swap} onPress={() => change(to, from)} style={[styles.place, styles.destination]}>
      <AppText variant="control" style={styles.link}>⇅ {swap}</AppText>
    </Press>
  </View>;
}
