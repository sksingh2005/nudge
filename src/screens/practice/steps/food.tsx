import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Keyboard, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import { deliveryNotes } from '@/companion/delivery-note';
import { words } from '@/recipe/pay-home';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Highlight, Pointed } from '@/components/highlight';
import { Press } from '@/components/press';
import { useStrings } from '@/i18n/language';
import { describe, formatInr } from '@/recipe/describe';
import { dishes, foodBill, meal, places } from '@/recipe/food';
import { shop } from '@/recipe/shopping';
import type { ChooseStep, ReviewStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { StepScreen } from '@/screens/practice/step-screen';
import type { Session } from '@/session/session';
import { colors, layout, type } from '@/theme';

const photo: Record<string, number> = {
  kitchen: require('@/assets/food/kitchen.jpg'),
  veg: require('@/assets/food/veg.jpg'),
  chicken: require('@/assets/food/chicken.jpg'),
  rice: require('@/assets/food/rice.jpg'),
};
const spice = '#B63717';
const green = '#12663C';
const info = (id: string) => id === 'kitchen' ? ['4.6', '25–30'] : ['4.3', '30–35'];

function Nearby() {
  const { language: l, activity, dispatch } = usePractice();
  const { open } = usePracticeNav();
  const { fontScale, width } = useWindowDimensions();
  const stacked = width < 355 || fontScale >= 1.4;
  const [query, setQuery] = useState('');
  const results = places.filter(p => {
    const items = dishes.filter(d => d.id !== 'rice' || p.id === 'rice');
    const terms = [p.id, ...Object.values(p.label), ...Object.values(p.detail!), ...items.flatMap(d =>
      [d.id, ...Object.values(d.label), ...Object.values(d.detail!)])].join(' ').normalize('NFKC').toLowerCase();
    return query.trim().normalize('NFKC').toLowerCase().split(/\s+/).every(word => terms.includes(word));
  });
  return <>
    <Pointed at="search" room={3} style={s.search}>
      <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={23} tintColor={spice} />
      <TextInput accessibilityLabel={meal.search[l]} style={s.input} placeholder={meal.search[l]} placeholderTextColor={colors.muted}
        value={query} maxLength={60} autoCorrect={false} returnKeyType="search" onChangeText={q => { activity(); setQuery(q); }} />
      {!!query && <Press label={shop.clear[l]} style={s.target} onPress={() => setQuery('')}><AppText variant="lead">×</AppText></Press>}
    </Pointed>
    <View style={s.stack}>
      {!results.length && <AppText>{meal.empty[l]}</AppText>}
      {results.map((p, index) => {
        const [rating, eta] = info(p.id);
        return <Press testID={`food-place-${p.id}`} key={p.id} label={[p.label[l], rating, eta, meal.eta[l], p.detail?.[l]].join(', ')}
          style={s.place} onPress={() => {
            Keyboard.dismiss();
            dispatch({ type: 'choose', field: 'restaurant', value: p.id });
            open('dish');
          }}>
          <Image source={photo[p.id]} style={s.hero} contentFit="cover" />
          <Pointed at={index === 0 ? "choices" : ""} room={-2} style={s.placeBody}>
            <View style={stacked ? s.vertical : s.row}>
              <AppText variant="lead" style={!stacked && s.grow}>{p.label[l]}</AppText>
              <AppText variant="control" style={s.rating}>★ {rating}</AppText>
            </View>
            <View style={stacked ? s.vertical : s.row}>
              <AppText variant="small" style={!stacked && s.grow}>{p.detail?.[l]}</AppText>
              <AppText variant="small">{eta} {meal.eta[l]}</AppText>
            </View>
          </Pointed>
        </Press>;
      })}
    </View>
  </>;
}

function Counter({ cart = false }: { cart?: boolean }) {
  const { session, dispatch, caption, language: l } = usePractice();
  const { returnTo } = usePracticeNav();
  const n = Number(session.choices.quantity);
  function adjust(next: number) {
    if (next === 0) {
      dispatch({ type: 'removeMeal' });
      if (cart) returnTo('dish');
    } else dispatch({ type: 'choose', field: 'quantity', value: String(next) });
  }
  const highlight = cart && caption?.highlight?.field === 'quantity';
  return <View style={s.counter}>
    <Highlight on={highlight && n > 2}>
      <Press testID="food-minus" label={(n === 1 ? shop.remove : shop.decrease)[l]} style={s.target} onPress={() => adjust(n - 1)}>
        <AppText variant="lead" style={s.red}>−</AppText>
      </Press>
    </Highlight>
    <AppText accessibilityLiveRegion="polite" variant="control" style={s.red}>{n}</AppText>
    <Highlight on={highlight && n < 2}>
      <Press testID="food-plus" label={shop.increase[l]} disabled={n >= 4} style={s.target} onPress={() => adjust(n + 1)}>
        <AppText variant="lead" style={n >= 4 ? s.muted : s.red}>+</AppText>
      </Press>
    </Highlight>
  </View>;
}

function Menu() {
  const { session, attempt, language: l, dispatch, caption } = usePractice();
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 365 || fontScale >= 1.4;
  const [veg, setVeg] = useState(false);
  const { restaurant, dish } = session.choices;
  const items = dishes.filter(d => (!veg || d.id !== 'chicken') && (d.id !== 'rice' || restaurant === 'rice'));
  if (attempt.variationId === 'food-type') items.reverse();
  const [rating, eta] = info(String(restaurant));
  return <>
    <View style={compact ? s.vertical : s.row}>
      <AppText variant="control" style={!compact && s.grow}>★ {rating}  ·  {eta} {meal.eta[l]}</AppText>
      <Press testID="food-veg-only" label={meal.vegOnly[l]} selected={veg} onPress={() => setVeg(!veg)} style={[s.filter, veg && s.filterOn]}>
        <AppText variant="control" style={s.green}>{veg ? '✓ ' : ''}{meal.vegOnly[l]}</AppText>
      </Press>
    </View>
    {items.map(item => {
      const meat = item.id === 'chicken';
      const selected = dish === item.id;
      const button = selected ? <Counter /> : (
        <Press testID={`food-add-${item.id}`} label={(dish ? meal.swap : meal.add)[l] + ' ' + item.label[l]} style={s.add}
          onPress={() => dispatch({ type: 'choose', field: 'dish', value: item.id })}>
          <AppText variant="control" style={s.red}>{(dish ? meal.swap : meal.add)[l]}</AppText>
        </Press>
      );
      const details = <View style={s.copy}>
        <View style={s.diet}>
          <View aria-hidden style={[s.mark, { borderColor: meat ? '#90421F' : green }]}>
            <View style={meat ? s.triangle : s.dot} />
          </View>
          <AppText variant="small" style={meat ? s.red : s.green}>{(meat ? meal.meat : meal.veg)[l]}</AppText>
        </View>
        <AppText variant="lead">{item.label[l]}</AppText>
        <AppText variant="control">{formatInr(item.priceInr!)}</AppText>
        <AppText variant="small">{item.detail?.[l]}</AppText>
      </View>;
      const correcting = item.id === 'veg' && caption?.highlight?.field === 'dish';
      return <Highlight key={item.id} on={!compact && correcting}>
        <View style={[s.card, !compact && s.dishRow]}>
          {item.id === 'veg' ? <Pointed at="choices" style={!compact && s.grow}>{details}</Pointed> : <View style={!compact && s.grow}>{details}</View>}
          <View style={s.picture}>
            <Image source={photo[item.id]} style={s.thumb} contentFit="cover" />
            {item.id === 'veg' ? <Pointed at="entry" room={3}><Highlight on={compact && correcting}>{button}</Highlight></Pointed> : button}
          </View>
        </View>
      </Highlight>;
    })}
  </>;
}

function Bill({ session }: { session: Session }) {
  const { language: l } = usePractice();
  const bill = foodBill(session.choices);
  const lines = [[shop.itemsTotal[l], bill.items], [shop.deliveryFee[l], bill.delivery], [meal.pack[l], bill.packing],
    [meal.tip[l], bill.tip], [shop.total[l], bill.total]] as const;
  return <View style={s.card}>
    {lines.map(([label, amount], i) => {
      const final = i === lines.length - 1;
      return <Pointed at={final ? "price" : ""} key={label} style={[s.row, final && s.rule]}>
        <AppText variant={final ? 'control' : 'body'} style={s.grow}>{label}</AppText>
        <AppText variant={final ? 'lead' : 'body'}>{formatInr(amount)}</AppText>
      </Pointed>;
    })}
  </View>;
}

export function FoodSummary({ session, edit = false }: { session: Session; edit?: boolean }) {
  const { attempt, language: l, caption, deliveryNote } = usePractice();
  const { returnTo } = usePracticeNav();
  const t = useStrings();
  const { width, fontScale } = useWindowDimensions();
  const stacked = edit && (width < 355 || fontScale >= 1.4);
  const fields = attempt.recipe.steps.filter((step): step is ChooseStep => step.kind === 'choose');
  return <>
    {!edit && session.orderPlaced && <View style={s.card}>
      <AppText variant="lead">{formatInr(foodBill(session.choices).total)} · {session.choices.method === 'upi' ? 'UPI · ' + t.paid : shop.cash[l]}</AppText>
      <AppText>{meal.done[l]}</AppText>
    </View>}
    <Pointed at="details" style={s.card}>
      {fields.map(({ field, label, options }) => {
        const address = field === 'delivery' && options.find(o => o.id === session.choices.delivery)?.detail;
        const value = describe(field, session.choices[field], attempt, l);
        return <Highlight key={field} on={edit && caption?.highlight?.field === field}>
          <View style={stacked ? s.vertical : s.row}>
            <View style={!stacked && s.grow}>
              <AppText variant="small">{label[l]}</AppText>
              <AppText variant="control">{value}</AppText>
              {address && <AppText variant="small">{address[l]}</AppText>}
              {address && deliveryNote && <AppText>{deliveryNotes[deliveryNote][l]}</AppText>}
            </View>
            {edit && <Press testID={`food-edit-${field}`} label={t.change + ' ' + value} onPress={() => returnTo(field)} style={s.target}>
              <AppText variant="control" style={s.red}>{t.change}</AppText>
            </Press>}
          </View>
        </Highlight>;
      })}
    </Pointed>
    <Bill session={session} />
  </>;
}

function DeliveryInstructions() {
  const { language: l, deliveryNote, draft, dictating, startNote, cancelNote, chooseNote, phase, finish } = usePractice();
  const action = (label: string, onPress: () => void) => (
    <Press label={label} onPress={onPress} style={s.link}>
      <AppText variant="control" style={s.red}>{label}</AppText>
    </Press>
  );
  const cancel = words('रहने दीजिए', 'राहू द्या', 'Cancel')[l];
  return <View style={s.card}>
    <AppText variant="control">{words('डिलीवरी के लिए कुछ कहना है?', 'डिलिव्हरीसाठी काही सांगायचंय?', 'Anything to tell the delivery person?')[l]}</AppText>
    {dictating ? <>
      <AppText accessibilityLiveRegion="polite">{phase === 'thinking'
        ? words('एक पल…', 'एक क्षण…', 'Just a moment…')[l]
        : words('इनमें से एक बात बोलिए', 'यापैकी एक वाक्य बोला', 'Say either line')[l]}</AppText>
      <AppText>{deliveryNotes.door[l]}</AppText>
      <AppText>{deliveryNotes.bell[l]}</AppText>
      {phase === 'listening' && action(words('हो गया', 'झालं', 'Done speaking')[l], finish)}
      {action(cancel, cancelNote)}
    </> : draft ? <>
      <AppText accessibilityLiveRegion="polite">{deliveryNotes[draft][l]}</AppText>
      {action(words('यही लिखिए', 'हेच लिहा', 'Add this note')[l], () => chooseNote(draft))}
      {action(cancel, () => chooseNote(deliveryNote))}
    </> : <>
      {draft === null && !deliveryNote && <AppText accessibilityLiveRegion="polite">{words('साफ़ सुनाई नहीं दिया। चाहें तो नीचे छूकर चुन लीजिए।', 'नीट ऐकू आलं नाही. हवं तर खाली टॅप करून निवडा.', 'I missed that. You can tap a line instead.')[l]}</AppText>}
      {deliveryNote ? <>
        <AppText>{deliveryNotes[deliveryNote][l]}</AppText>
        {action(words('हटाइए', 'काढा', 'Remove note')[l], () => chooseNote(null))}
      </> : <>
        {action(deliveryNotes.door[l], () => chooseNote('door'))}
        {action(deliveryNotes.bell[l], () => chooseNote('bell'))}
      </>}
      {!deliveryNote && action(words('बोलकर लिखिए', 'बोलून लिहा', 'Say a note')[l], startNote)}
    </>}
  </View>;
}

function Checkout({ step }: { step: ChooseStep }) {
  const { session, language: l, caption, dispatch, attempt } = usePractice();
  const { returnTo } = usePracticeNav();
  const c = session.choices;
  const t = useStrings();
  const bill = foodBill(c);
  if (step.id === 'quantity') return <>
    <View style={s.card}>
      <AppText variant="lead">{describe('restaurant', c.restaurant, attempt, l)}</AppText>
      <View style={s.row}>
        <Image source={photo[String(c.dish)]} style={s.mini} />
        <View style={s.grow}>
          <AppText variant="control">{describe('dish', c.dish, attempt, l)}</AppText>
          <Press label={t.change} style={s.link} onPress={() => returnTo('dish')}><AppText style={s.red}>{t.change}</AppText></Press>
        </View>
      </View>
      <Pointed at="choices" style={[s.row, s.rule]}>
        <Counter cart />
        <AppText variant="lead">{formatInr(bill.items)}</AppText>
      </Pointed>
    </View>
    <Bill session={session} />
  </>;
  return <>
    <View style={s.card}>
      <AppText variant="lead">{step.label[l]}</AppText>
      {step.id === 'tip' && <AppText variant="small">{meal.optional[l]}</AppText>}
      {step.options.map(o => {
        const active = c[step.field] === o.id;
        const detail = step.id === 'method' ? (o.id === 'cod' ? shop.cashDue[l] : ('₹' + bill.total + ' · UPI')).replace('{total}', formatInr(bill.total)) : o.detail?.[l];
        const target = o.id === attempt.wants[step.field];
        return <Pointed key={o.id} at={target ? 'choices' : ''} room={4}>
          <Highlight on={caption?.highlight?.field === step.field && caption.highlight.value === o.id}>
            <Press testID={`food-option-${o.id}`} label={[o.label[l], detail].filter(Boolean).join(', ')} selected={active}
              onPress={() => dispatch({ type: 'choose', field: step.field, value: o.id })} style={[s.option, active && s.active]}>
              <View style={[s.radio, active && s.checked]} />
              <View style={s.grow}>
                <AppText variant="control">{o.label[l]}</AppText>
                {detail && <AppText variant="small">{detail}</AppText>}
              </View>
            </Press>
          </Highlight>
        </Pointed>;
      })}
    </View>
    {step.id === 'delivery' && <DeliveryInstructions />}
    <Bill session={session} />
  </>;
}

export function FoodScreen({ step }: { step: ChooseStep | ReviewStep }) {
  const { session, language: l, attempt } = usePractice();
  const { goOn } = usePracticeNav();
  const c = session.choices;
  const browsing = step.id === 'restaurant';
  const menu = step.id === 'dish';
  const ready = step.kind === 'review' || c[step.field] !== undefined;
  const bill = foodBill(c);
  const action = step.kind === 'review' ? (c.method === 'upi' ? shop.pay : shop.place)[l] : step.next![l];
  const title = menu ? describe('restaurant', c.restaurant, attempt, l) : step.title[l];
  return <StepScreen id={step.id} title={title} footerShown={ready} footer={browsing ? undefined : (
    <Pointed at="done" room={4}>
      <Button testID={`food-next-${step.id}`} label={action + '  ·  ' + formatInr(menu ? bill.items : bill.total)} disabled={!ready} onPress={() => goOn(step.id)} />
    </Pointed>
  )}>
    {browsing ? <Nearby /> : menu ? <Menu /> : step.kind === 'review' ? <FoodSummary session={session} edit /> : <Checkout step={step} />}
  </StepScreen>;
}

const s = StyleSheet.create({
  grow: { flex: 1, minWidth: 0 },
  vertical: { alignItems: 'flex-start', gap: 4 },
  stack: { gap: 16 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  search: { flexDirection: 'row', gap: 9, alignItems: 'center', paddingHorizontal: 12, borderRadius: 14, backgroundColor: 'white', borderWidth: 1, borderColor: '#D9DAE1' },
  input: { ...type.body, paddingVertical: 6, flex: 1, minWidth: 0, minHeight: layout.touch },
  target: { minWidth: 46, minHeight: 46, alignItems: 'center', justifyContent: 'center' },
  link: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  place: { backgroundColor: 'white', borderRadius: 19, borderWidth: 1, borderColor: '#E5E5EA' },
  placeBody: { padding: 13, gap: 3 },
  rating: { color: 'white', backgroundColor: green, paddingHorizontal: 8, borderRadius: 8, overflow: 'hidden' },
  hero: { width: '100%', height: 146 },
  card: { padding: 14, borderRadius: 17, gap: 11, backgroundColor: 'white', borderWidth: 1, borderColor: '#E8E8EC' },
  dishRow: { flexDirection: 'row', alignItems: 'center' },
  diet: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  mark: { width: 17, height: 17, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: green },
  triangle: { borderBottomWidth: 9, borderLeftWidth: 5, borderRightWidth: 5, borderColor: 'transparent', borderBottomColor: '#90421F' },
  copy: { gap: 3 },
  picture: { alignItems: 'center', alignSelf: 'center', maxWidth: '100%' },
  thumb: { width: 132, height: 124, borderRadius: 16, marginBottom: -14 },
  mini: { width: 78, height: 78, borderRadius: 12 },
  filter: { borderRadius: 24, backgroundColor: 'white', borderWidth: 1, borderColor: '#BCC6C2', paddingHorizontal: 14, minHeight: 46, justifyContent: 'center' },
  filterOn: { backgroundColor: '#E3F6EB', borderColor: green },
  add: { minWidth: 112, minHeight: 46, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1, borderColor: spice, backgroundColor: '#FFF6F0' },
  counter: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, borderColor: spice, backgroundColor: '#FFF6F0', gap: 5 },
  muted: { color: colors.muted },
  red: { color: spice },
  green: { color: green },
  rule: { borderTopWidth: 1, borderColor: '#E5E5EA', paddingTop: 10 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13, borderRadius: 13, borderWidth: 1, borderColor: '#D9DAE1' },
  active: { backgroundColor: '#FFF6F0', borderColor: spice },
  radio: { width: 21, height: 21, borderRadius: 11, borderWidth: 1, borderColor: colors.muted },
  checked: { borderWidth: 6, borderColor: spice },
});
