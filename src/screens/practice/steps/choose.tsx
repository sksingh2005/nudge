import { CabRoute } from './cab-route';
import { SymbolView } from 'expo-symbols';
import { FareBreakdown } from './pay';
import { words } from '@/recipe/pay-home';
import { useState } from 'react';
import { Keyboard, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import { useAccent } from '@/components/accent';
import { Art } from '@/components/art';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Pointed } from '@/components/highlight';
import { Press } from '@/components/press';
import { useStrings } from '@/i18n/language';
import { railStrings } from '@/i18n/strings';
import { describe, formatInr } from '@/recipe/describe';
import { selectedRail } from '@/recipe/rail';
import type { ChooseStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { Highlight, StepScreen } from '@/screens/practice/step-screen';
import { colors, layout, radius, spacing, type } from '@/theme';

export function ChooseScreen({ step }: { step: ChooseStep }) {
  const t = useStrings();
  const accent = useAccent();
  const { attempt, session, caption, dispatch, language, activity } = usePractice();
  const passenger = attempt.recipe.id === 'train' && step.field === 'passenger';
  const travelSearch = step.field === 'station' || step.field === 'city';
  const payment = attempt.recipe.picture === 'upi';
  const { goOn, returnTo } = usePracticeNav();
  const cab = attempt.recipe.picture === 'cab';
  const { fontScale } = useWindowDimensions();
  const [routeOpen, setRouteOpen] = useState(false);
  const large = fontScale >= 1.5;
  const clinic = attempt.recipe.id === 'doctor' && (step.field === 'day' || step.field === 'slot');
  const refill = attempt.recipe.id === 'gas' && step.field === 'refill';
  const plan = attempt.recipe.id === 'recharge' && step.field === 'plan';
  const period = attempt.recipe.id === 'electricity' && step.field === 'period';
  const plate = cab && step.field === 'car';
  const comparing = cab && step.field === 'ride';
  const collapseRoute = large || comparing;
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
  const { recipe } = attempt;
  const previous = ['doctor', 'gas', 'recharge', 'electricity'].includes(recipe.id)
    ? recipe.steps.slice(0, recipe.steps.findIndex(item => item.id === step.id))
      .filter((item): item is ChooseStep => item.kind === 'choose' && session.choices[item.field] !== undefined)
    : [];
  const booking = selectedRail(attempt, session.choices);
  function choose(value: string) {
    Keyboard.dismiss();
    if (search) setQuery('');
    dispatch({ type: 'choose', field: step.field, value });
  }
  const subtitle = search ? [t.origin + ' ' + route.from[language], route.fromCode].filter(Boolean).join(' · ') : booking &&
    `${booking.train.name[language]} · ${booking.travelClass.label[language]}`;

  return (
    <StepScreen
      id={step.id}
      title={step.title[language]}
      subtitle={subtitle}
      footer={
        <Pointed at="done">
          <Button label={step.next?.[language] ?? t.goOn} disabled={picked === undefined || ((travelSearch || cab) && !!matches && !options.some(o => o.id === picked))} onPress={() => goOn(step.id)} />
        </Pointed>
      }>
      {cab && step.field === 'destination' && !search && <View style={styles.search}>
        <SymbolView name={{ios:'magnifyingglass',android:'search',web:'search'}} size={24} tintColor={accent} style={{alignSelf:'center',marginLeft:spacing.md}}/>
        <TextInput testID="cab-search" accessibilityLabel={step.label[language]} placeholder={step.label[language]} placeholderTextColor={colors.muted} style={styles.input} value={query} onChangeText={value=>{activity();setQuery(value)}} maxLength={50} />
        {!!query && <Press label={rail.clearSearch} style={styles.clear} onPress={()=>setQuery('')}><AppText variant="title">×</AppText></Press>}
      </View>}
      {cab && ['destination', 'pickup', 'ride'].includes(step.id) && <CabRoute compact={comparing} />}
      {cab && step.id !== 'destination' && (
        <View style={styles.journey}>
          {collapseRoute && <Press label={words("रास्ता देखें या बदलें", "मार्ग पाहा किंवा बदला", "View or edit route")[language]} onPress={() => setRouteOpen(!routeOpen)} style={styles.routeToggle}><AppText variant="control">{words("रास्ता देखें या बदलें", "मार्ग पाहा किंवा बदला", "View or edit route")[language]} {routeOpen ? "−" : "+"}</AppText></Press>}
          {['pickup', 'destination', 'ride'].map(field => {
            const value = session.choices[field];
            if (field === step.field || value === undefined || (collapseRoute && !routeOpen) || (step.id === 'car' && field !== 'ride')) return null;
            return <View key={field} style={styles.stop}>
              <View style={[styles.dot, { backgroundColor: field === 'pickup' ? colors.action : colors.ink }]} />
              <AppText variant="control" style={styles.words}>{describe(field, value, attempt, language)}</AppText>
              {step.id !== "car" && <Press label={t.change + ", " + describe(field, value, attempt, language)} onPress={() => returnTo(field)} style={styles.edit}><AppText variant="control" style={{ color: colors.action }}>{t.change}</AppText></Press>}
            </View>;
          })}
        </View>
      )}
      {previous.length > 0 && <View style={styles.summary}>
        {previous.map(item => {
          const value = describe(item.field, session.choices[item.field], attempt, language);
          return <Press key={item.id} style={[styles.stop, { minHeight: layout.touch }]} label={[item.label[language], value, t.change].join(', ')}
            onPress={() => returnTo(item.id)}>
            <AppText variant="control" style={styles.words}>{value}</AppText>
            <AppText variant="small" style={{ color: accent }}>{t.change}</AppText>
          </Press>;
        })}
      </View>}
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
      {plate && <View style={styles.arrival}>
        <Art picture="cab" size={64}/>
        <View style={styles.words}>
          <AppText variant="small">{step.title[language]}</AppText>
          <AppText variant="title" style={styles.plate}>{step.label[language]}</AppText>
        </View>
      </View>}
      {step.sample && (
        <Pointed at="slip" corner={radius.card} style={styles.sample}>
          <AppText variant="small">{step.sample.label[language]}</AppText>
          <AppText variant="control">{step.sample.value[language]}</AppText>
        </Pointed>
      )}
      <Pointed at="choices" style={comparing ? styles.rides : payment ? styles.payChoices : styles.choices}>
        <AppText variant="lead" accessibilityRole="header" >{plate ? words("गाड़ी का नंबर","गाडीचा क्रमांक","Vehicle number")[language] : step.label[language]}</AppText>
        {cab && step.field === 'ride' && <View style={styles.columns}>
          <AppText variant="small" style={styles.words}>{words('गाड़ी', 'गाडी', 'Cab')[language]}</AppText>
          <AppText variant="small" style={styles.metric}>{words('आएगी', 'येईल', 'Pickup')[language]}</AppText>
          <AppText variant="small" style={styles.metric}>{words('किराया', 'भाडं', 'Fare')[language]}</AppText>
        </View>}
        {options.length === 0 && <AppText variant="small" aria-live="polite">{cab ? words('जगह नहीं मिली','जागा सापडली नाही','No places found')[language] : step.field === 'city' ? words('शहर नहीं मिला', 'शहर सापडलं नाही', 'No matching city')[language] : rail.noStations}</AppText>}
        <View style={clinic ? styles.slots : styles.payChoices}>
        {options.map(option => (
          <Highlight key={option.id} style={clinic && styles.slotWrap} on={target === option.id}>
            <Press
              testID={step.field+"-"+option.id}
              accessibilityState={{ selected: option.id === picked }}
              label={[describe(step.field, option.id, attempt, language), option.code, option.detail?.[language]].filter(Boolean).join(', ')}
              selected={option.id === picked}
              style={[styles.option, cab && styles.cabOption, (payment || clinic || refill || plate) && styles.payOption, clinic && styles.slot, picked === option.id && {
                borderColor: accent, backgroundColor: payment ? colors.paySoft : colors.actionSoft,
              }]}
              onPress={() => choose(option.id)}>
              {clinic && <SymbolView aria-hidden name={step.field === 'day' ? {ios:'calendar',android:'calendar_month',web:'calendar_month'} : {ios:'clock',android:'schedule',web:'schedule'}} size={25} tintColor={accent}/>}
              {refill && <View style={styles.cylinders}>
                <Art picture="gas" size={36}/>
                {option.id==='two' && <Art picture="gas" size={36}/>}
              </View>}
              {plate && <Art picture="cab" size={40}/>}
              {travelSearch && <SymbolView aria-hidden name={{ ios: 'mappin', android: 'location_on', web: 'location_on' }} size={layout.icon} tintColor={colors.muted} />}
              {passenger && <View aria-hidden style={styles.avatar}>
                <AppText variant="lead" style={{ color: colors.rail }}>{option.label[language][0]}</AppText>
              </View>}
              <View style={clinic ? styles.slotText : comparing && !large ? styles.rideName : styles.words}>
                {comparing && !large && <Art picture="cab" size={32} />}
                <AppText variant={comparing || clinic ? "control" : "lead"} style={plate ? styles.plate : comparing ? { flexShrink: 1 } : undefined}>{comparing ? option.label[language].split(' · ')[0] : describe(step.field, option.id, attempt, language)}</AppText>
                {plan && option.priceInr && <AppText variant="small" style={{color:colors.pay}}>
                  {words('रोज़ का खर्च','दररोजचा खर्च','Daily cost')[language]} · ₹{(option.priceInr / (option.id === 'week' ? 7 : 28)).toFixed(2)}
                </AppText>}
                {passenger && <AppText variant="small">{words('अभ्यास के यात्री', 'सरावातील प्रवासी', 'Practice passenger')[language]}</AppText>}
                {option.detail && !comparing && <AppText variant="small" style={period && [styles.billStatus, {color:option.id==='nov'?colors.action:colors.waitlist,backgroundColor:option.id==='nov'?colors.voiceHint:colors.companionSoft}]}>{option.detail[language]}</AppText>}
                {cab && step.field === 'ride' && large && <AppText>{option.detail?.[language]} · ₹{option.priceInr}</AppText>}
              </View>
              {cab && step.field === 'ride' && !large && <>
                <AppText variant="control" style={styles.metric}>{option.detail?.[language].replace(" away", "")}</AppText>
                <AppText variant="control" style={styles.metric}>₹{option.priceInr}</AppText>
              </>}
              {option.code && <AppText variant="control" style={styles.code}>{option.code}</AppText>}
              <View aria-hidden style={[styles.radio, option.id === picked && { borderWidth: 6, borderColor: accent }]} />
            </Press>
          </Highlight>
        ))}
        </View>
        {refill && picked && <View style={styles.summary}>
          <AppText variant="control" accessibilityLiveRegion="polite">{picked==='two'?2:1} × {formatInr(step.options[0].priceInr!)} = {formatInr(step.options.find(o=>o.id===picked)!.priceInr!)}</AppText>
        </View>}
      </Pointed>
      {step.field === 'insurance' && <FareBreakdown />}
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  summary: { paddingVertical:spacing.xs,paddingHorizontal: spacing.md, borderRadius: radius.tile, backgroundColor: colors.page },
  avatar: { minWidth: layout.touch, minHeight: layout.touch, alignItems: 'center', justifyContent: 'center',
    borderRadius: radius.full, backgroundColor: colors.shopAccent },
  journey: { gap: spacing.sm },
  routeToggle: { minHeight: layout.touch, alignItems: 'center', justifyContent: 'center' },
  edit: { minWidth: layout.touch, minHeight: layout.touch, alignItems: 'center', justifyContent: 'center' },
  columns: { flexDirection: 'row', gap: spacing.sm, padding: spacing.sm, backgroundColor: colors.tool },
  rides: { gap: spacing.xs },
  rideName: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  metric: { width: 68, textAlign: 'right', flexShrink: 0 },
  cabOption: { minHeight: layout.rowTouch, flexWrap: 'nowrap', gap: spacing.sm },
  slots: { flexDirection:'row', flexWrap:'wrap',gap:spacing.sm },
  slotWrap:{flexBasis:138,flexGrow:1},
  slot:{flexDirection:'column',alignItems:'flex-start',height:'100%'},
  slotText:{width:'100%'},
  billStatus: {alignSelf:"flex-start",borderRadius:radius.control,paddingHorizontal:spacing.sm,paddingVertical:spacing.xs},
  cylinders:{flexDirection:'row'},
  arrival:{flexDirection:'row',alignItems:'center',gap:spacing.md,padding:spacing.md,backgroundColor:colors.page,borderRadius:radius.tile},
  plate:{backgroundColor:colors.companionSoft,color:colors.cab,paddingHorizontal:spacing.sm,borderWidth:1,borderColor:colors.cab,borderRadius:radius.control,fontVariant:['tabular-nums']},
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
    paddingHorizontal: spacing.sm, paddingVertical: spacing.sm, backgroundColor: colors.card,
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
