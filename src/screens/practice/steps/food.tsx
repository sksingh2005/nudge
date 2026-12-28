import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Keyboard, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import { deliveryNotes, type DeliveryNote } from '@/companion/delivery-note';
import { payName, words } from '@/recipe/pay-home';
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

export const photo: Record<string, number> = {
  kitchen: require('@/assets/food/kitchen.jpg'),
  veg: require('@/assets/food/veg.jpg'),
  chicken: require('@/assets/food/chicken.jpg'),
  rice: require('@/assets/food/rice.jpg'),
};
const spice = '#B63717';
const green = '#12663C';
export const info = (id: string) => id === 'kitchen' ? ['4.6', '25–30'] : ['4.3', '30–35'];

function Nearby() {
  const { language: l, activity, dispatch, session, attempt } = usePractice();
  const { open } = usePracticeNav();
  const { fontScale, width } = useWindowDimensions();
  const stacked = width < 355 || fontScale >= 1.4;
  const [query, setQuery] = useState('');
  const [pending, setPending] = useState<string>();
  function enter(id: string) {
    setPending(undefined);
    dispatch({ type: 'choose', field: 'restaurant', value: id });
    open('dish');
  }
  const c = session.choices;
  if (pending) return <View style={s.card}>
    <AppText variant="title">{describe('restaurant', pending, attempt, l)}</AppText>
    <AppText>{meal.switch[l]}</AppText>
    <AppText variant="lead">{c.quantity} × {describe('dish', c.dish, attempt, l)} · {formatInr(foodBill(c).total)}</AppText>
    <Button label={meal.keep[l]} onPress={() => enter(String(c.restaurant))} />
    <Button testID="food-switch" secondary label={meal.replaceCart[l]} onPress={() => enter(pending)} />
  </View>;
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
          selected={c.restaurant === p.id} style={s.place} onPress={() => {
            Keyboard.dismiss();
            if (c.dish && c.restaurant !== p.id) setPending(p.id);
            else enter(p.id);
          }}>
          <Image source={photo[p.id]} style={s.hero} contentFit="cover" />
          <Pointed at={index === 0 ? "choices" : ""} room={-2} style={s.placeBody}>
            <View style={stacked ? s.vertical : s.row}>
              <AppText variant="lead" style={!stacked && s.grow}>{c.restaurant === p.id ? '✓ ' : ''}{p.label[l]}</AppText>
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

function RestaurantHeader() {
  const { session, attempt, language: l } = usePractice();
  const { back } = usePracticeNav();
  const t = useStrings();
  const { fontScale, height } = useWindowDimensions();
  const place = places.find(p => p.id === session.choices.restaurant) ?? places[0];
  const [rating, eta] = info(place.id);
  return <View style={s.banner}>
    <Image source={photo[place.id]} style={StyleSheet.absoluteFill} contentFit="cover" />
    <View style={s.shade}>
      <Press label={t.back} onPress={back} style={s.target}>
        <SymbolView name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} size={26} tintColor="white" />
      </Press>
      <View style={s.grow}>
        <AppText accessibilityRole="header" variant="title" maxFontSizeMultiplier={1.5} style={s.white}>
          {describe('restaurant', place.id, attempt, l)}
        </AppText>
        {fontScale < 1.4 && height >= 710 && <>
          <AppText variant="small" style={s.white}>{place.detail?.[l]}</AppText>
          <View style={s.meta}>
            <AppText variant="control" style={s.rating}>★ {rating}</AppText>
            <AppText variant="control" style={s.white}>{eta} {meal.eta[l]}</AppText>
          </View>
        </>}
      </View>
    </View>
  </View>;
}

function Menu() {
  const { session, attempt, language: l, dispatch, caption, activity } = usePractice();
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 350 || fontScale >= 1.3;
  const [filter,setFilter]=useState('');
  const term=filter.trim().toLowerCase().normalize('NFKC');
  const [veg, setVeg] = useState(false);
  const { restaurant, dish } = session.choices;
  const items = dishes.filter(d => (d.id !== 'rice' || restaurant === 'rice') &&
    (caption?.highlight?.value === d.id || ((!veg || d.id !== 'chicken') &&
      [d.id,...Object.values(d.label),...Object.values(d.detail ?? {})].some(value=>value.toLowerCase().normalize('NFKC').includes(term)))));
  const search=words('मेन्यू में खोजें','मेनूमध्ये शोधा','Search menu')[l];
  if (attempt.variationId === 'food-type') items.reverse();
  return <>
    <View style={s.row}>
      <AppText variant="lead">{meal.menu[l]} ({items.length})</AppText>
      <Press testID="food-veg-only" label={meal.vegOnly[l]} selected={veg} onPress={() => setVeg(!veg)} style={[s.filter, veg && s.filterOn]}>
        <AppText variant="control" style={s.green}>{veg ? '✓ ' : ''}{meal.vegOnly[l]}</AppText>
        <View style={[s.track, veg && s.trackOn]}><View style={[s.knob, veg && s.knobOn]} /></View>
      </Press>
    </View>
    <View style={s.search}>
      <SymbolView name={{ios:'magnifyingglass',android:'search',web:'search'}} size={22} tintColor={spice}/>
      <TextInput testID="menu-search" placeholder={search} accessibilityLabel={search} placeholderTextColor={colors.muted} value={filter} style={s.input} maxLength={45} onChangeText={text=>{activity();setFilter(text)}} />
      {!!filter && <Press label={shop.clear[l]} style={s.target} onPress={()=>setFilter('')}><AppText variant="lead">×</AppText></Press>}
    </View>
    {!items.length && <AppText accessibilityLiveRegion="polite">{words('ऐसा व्यंजन नहीं मिला','असा पदार्थ सापडला नाही','No matching dishes')[l]}</AppText>}
    {veg && dish === 'chicken' && <Press label={meal.meat[l]} onPress={() => setVeg(false)} style={s.link}>
      <AppText style={s.red}>{describe('dish', dish, attempt, l)} · {meal.swap[l]}</AppText>
    </Press>}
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
        <AppText variant="lead">{item.label[l]}{selected ? ' ✓' : ''}</AppText>
        <AppText variant="control">{formatInr(item.priceInr!)}</AppText>
        <AppText variant="small">{item.detail?.[l]}</AppText>
      </View>;
      const correcting = item.id === 'veg' && caption?.highlight?.field === 'dish';
      return <Highlight key={item.id} on={!compact && correcting}>
        <View style={[s.dish, !compact && s.dishRow]}>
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
  const lines = [[meal.subtotal[l], bill.items], [shop.deliveryFee[l], bill.delivery], [meal.pack[l], bill.packing],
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

export function FoodSummary({ session }: { session: Session }) {
  const { attempt, language: l, deliveryNote } = usePractice();
  const t = useStrings();
  const c = session.choices;
  const online = c.method === 'upi';
  const delivery = attempt.recipe.steps.find((step): step is ChooseStep => step.kind === 'choose' && step.field === 'delivery');
  const address = delivery?.options.find(o => o.id === c.delivery);
  return <>
    <Pointed at="details" style={s.card}>
      <View style={s.row}>
        <Image source={photo[String(c.dish)]} style={s.mini} />
        <View style={s.grow}>
          <AppText variant="lead">{c.quantity} × {describe('dish', c.dish, attempt, l)}</AppText>
          <AppText variant="small">{describe('restaurant', c.restaurant, attempt, l)}</AppText>
        </View>
      </View>
      <View style={s.rule}>
        <AppText variant="control">{address?.label[l]} · {address?.detail?.[l]}</AppText>
        {deliveryNote && <AppText>{deliveryNotes[deliveryNote][l]}</AppText>}
      </View>
      <View style={[s.row, s.rule]}>
        <AppText variant="control" style={s.grow}>{online ? (session.orderPlaced ? 'UPI · ' + t.paid : shop.online[l]) : meal.cash[l]}</AppText>
        <AppText variant="lead">{formatInr(foodBill(c).total)}</AppText>
      </View>
      {session.orderPlaced && <>
        <AppText>{online ? meal.due[l] : meal.now[l]} · ₹0</AppText>
        <AppText variant="small">{meal.done[l]}</AppText>
      </>}
    </Pointed>
    <Bill session={session} />
  </>;
}

function DeliveryInstructions({ deliveryNote, chooseNote }: { deliveryNote: DeliveryNote | null; chooseNote: (note: DeliveryNote | null) => void }) {
  const { language: l, draft, dictating, startNote, cancelNote, phase, finish } = usePractice();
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

function CartMeal({ snapshot }: { snapshot?: Session }) {
  const { session, attempt, language: l, caption } = usePractice();
  const { returnTo } = usePracticeNav();
  const c = (snapshot ?? session).choices;
  const [, eta] = info(String(c.restaurant));
  const dish = dishes.find(d => d.id === c.dish);
  const { fontScale, width } = useWindowDimensions();
  const stacked = fontScale >= 1.25 || width < 355;
  if (!dish) return null;
  return <View style={s.card}>
    <View style={s.row}>
      <Image source={photo[String(c.restaurant)]} style={s.mini} />
      <View style={s.grow}>
        <AppText variant="lead">{describe('restaurant', c.restaurant, attempt, l)}</AppText>
        <AppText variant="small">{eta} {meal.eta[l]}</AppText>
      </View>
      {!snapshot && <Press testID="food-edit-dish" label={meal.menu[l]} style={s.target} onPress={() => returnTo('dish')}>
        <AppText variant="control" style={s.red}>{meal.menu[l]}</AppText>
      </Press>}
    </View>
    <Highlight on={!snapshot && caption?.highlight?.field === 'dish'}>
      <Pointed at={snapshot ? '' : 'choices'} style={[stacked ? s.vertical : s.row, s.rule]}>
        <Image source={photo[dish.id]} style={s.mini} />
        <View style={!stacked && s.grow}>
          <AppText variant="control">{dish.label[l]}</AppText>
          <AppText variant="small">{c.quantity} × {formatInr(dish.priceInr!)} · {formatInr(foodBill(c).items)}</AppText>
        </View>
        {!snapshot && <Counter cart />}
      </Pointed>
    </Highlight>
  </View>;
}

function EditRow({ field }: { field: 'delivery' | 'tip' | 'method' }) {
  const { session, language: l, attempt, caption, deliveryNote } = usePractice();
  const { open } = usePracticeNav();
  const t = useStrings();
  const step = attempt.recipe.steps.find((item): item is ChooseStep => item.kind === 'choose' && item.field === field)!;
  const option = step.options.find(o => o.id === session.choices[field]);
  const title = field === 'delivery' && option ? meal.deliver[l] + (l === 'en' ? ' ' : ' · ') + option.label[l]
    : field === 'method' ? shop.paymentStep[l] : step.label[l];
  const detail = field === 'delivery' ? option?.detail?.[l] ?? step.options.map(o => o.label[l]).join(' / ') : option?.label[l];
  const action = option ? t.change : words('चुनें', 'निवडा', 'Choose')[l];
  const icon = field === 'delivery' ? { ios: 'house', android: 'home', web: 'home' } as const
    : field === 'tip' ? { ios: 'receipt', android: 'receipt', web: 'receipt' } as const
    : { ios: 'creditcard', android: 'payment', web: 'payment' } as const;
  const note = field === 'delivery' && deliveryNote ? deliveryNotes[deliveryNote][l] : undefined;
  return <Highlight on={caption?.highlight?.field === field}>
    <Press testID={`food-edit-${field}`} label={[title, detail, note, action].filter(Boolean).join(', ')}
      style={[s.row, s.edit]} onPress={() => open(field)}>
      <SymbolView name={icon} size={22} tintColor={spice} />
      <View style={s.grow}>
        <AppText variant="control">{title}</AppText>
        {detail && <AppText variant={field === 'method' ? 'control' : 'small'}>{detail}</AppText>}
        {note && <AppText variant="small">{note}</AppText>}
      </View>
      <AppText variant="control" style={s.red}>{action}</AppText>
    </Press>
  </Highlight>;
}

/** Cart and review are the same surface. Only a complete cart can run the review transition. */
function Cart() {
  const { session, beforeFoodEdit, language: l } = usePractice();
  const { goOn, open, returnTo } = usePracticeNav();
  const { fontScale, height } = useWindowDimensions();
  const [expanded, setExpanded] = useState(false);
  const c = (beforeFoodEdit ?? session).choices;
  const total = formatInr(foodBill(c).total);
  const ready = !!c.delivery && !!c.method;
  const id = ready ? 'review' : 'quantity';
  const compactFooter = fontScale >= 1.3 || height < 710;
  const pinMethod = !compactFooter && height >= 740;
  const label = !c.delivery ? shop.addressNext[l] : !c.method ? meal.payment[l] : c.method === 'upi' ? meal.payNow[l] : shop.place[l];
  function proceed() {
    if (ready) goOn('review');
    else goOn('quantity', () => open(c.delivery ? 'method' : 'delivery'));
  }
  return <StepScreen id={id} title={shop.cart[l]} footer={<>
    {ready && pinMethod && <EditRow field="method" />}
    <Pointed at="done" room={3}>
      {compactFooter ? <Button testID={`food-next-${id}`} label={label} onPress={proceed} /> :
        <Press testID={`food-next-${id}`} label={label + ' · ' + total} onPress={proceed} style={[s.row, s.primary]}>
          <View>
            <AppText variant="lead" style={s.white}>{total}</AppText>
            <AppText variant="small" style={s.white}>{shop.total[l]}</AppText>
          </View>
          <AppText variant="control" style={[s.white, s.end]}>{label} ›</AppText>
        </Press>}
    </Pointed>
  </>}>
    <Pointed at="details" room={3} style={s.group}>
      <CartMeal />
      <View style={s.card}>
        <EditRow field="delivery" />
        <EditRow field="tip" />
        {ready && !pinMethod && <EditRow field="method" />}
      </View>
    </Pointed>
    {ready && <Press label={meal.bill[l] + ' · ' + total} accessibilityState={{ expanded }}
      onPress={() => setExpanded(!expanded)} style={[s.row, s.card]}>
      <AppText variant="control" style={s.red}>{meal.bill[l]} · {total}</AppText>
      <AppText variant="lead">{expanded ? '−' : '+'}</AppText>
    </Press>}
    {(!ready || expanded) && <Bill session={session} />}
    <Press testID="food-edit-restaurant" label={meal.nearby[l]} style={s.link} onPress={() => returnTo('restaurant')}>
      <AppText variant="control" style={s.red}>{meal.nearby[l]}</AppText>
    </Press>
  </StepScreen>;
}

function ChoiceSheet({ step }: { step: ChooseStep }) {
  const { fontScale } = useWindowDimensions();
  const { session, beforeFoodEdit, language: l, caption, dispatch, attempt, deliveryNote, chooseNote, dictating } = usePractice();
  const { goOn, returnTo, back } = usePracticeNav();
  const t = useStrings();
  const [note, setNote] = useState(deliveryNote);
  const [showNotes, setShowNotes] = useState(!!deliveryNote);
  const c = session.choices;
  const bill = foodBill(c);
  const selected = step.options.find(o => o.id === c[step.field]);
  const label = step.id === 'tip' ? meal.update[l] + ' · ' + formatInr(bill.total)
    : (step.id === 'delivery' ? meal.deliver[l] : meal.use[l]) + (l === 'en' ? ' ' : ' · ') + (selected?.label[l] ?? '');
  function save() {
    goOn(step.id, () => {
      if (step.id === 'delivery') chooseNote(note);
      dispatch({ type: 'saveFoodEdit' });
      returnTo('quantity');
    });
  }
  return <StepScreen id={step.id} title={shop.cart[l]} canGoBack={false}
    sheetBackdrop={<View style={s.backdrop}><CartMeal snapshot={beforeFoodEdit ?? session} /></View>}
    footer={selected && !dictating ? <Pointed at="done" room={3}>
      <Button testID={`food-next-${step.id}`} label={fontScale >= 1.5 ? meal.update[l] : label} onPress={save} />
    </Pointed> : undefined}>
    <View style={s.row}>
      <AppText variant="lead" accessibilityRole="header" style={s.grow}>{step.label[l]}</AppText>
      <Press testID="food-cancel" label={t.back} onPress={back} style={s.target}><AppText variant="title">×</AppText></Press>
    </View>
    {step.id === 'tip' && <AppText variant="small">{meal.optional[l]}</AppText>}
    {step.id === 'method' && <AppText variant="lead">{shop.total[l]} · {formatInr(bill.total)}</AppText>}
    {(step.id === 'method' ? [...step.options].reverse() : step.options).map(o => {
      const active = selected?.id === o.id;
      const detail = step.id === 'method' ? (o.id === 'cod' ? shop.cashDue[l].replace('{total}', formatInr(bill.total))
        : payName[l] + ' · ' + formatInr(bill.total)) : o.detail?.[l];
      return <Pointed key={o.id} at={o.id === attempt.wants[step.field] ? 'choices' : ''} room={3}>
        <Highlight on={caption?.highlight?.field === step.field && caption.highlight.value === o.id}>
          <Press testID={`food-option-${o.id}`} label={[o.label[l], detail].filter(Boolean).join(', ')} selected={active}
            onPress={() => dispatch({ type: 'choose', field: step.field, value: o.id })} style={[s.option, active && s.active]}>
            <View style={s.grow}>
              <AppText variant="lead">{o.label[l]}</AppText>
              {detail && <AppText variant="small">{detail}</AppText>}
            </View>
            <AppText style={s.red} variant="lead">{active ? '✓' : '○'}</AppText>
          </Press>
        </Highlight>
      </Pointed>;
    })}
    {step.id === 'delivery' && <>
      <Press label={meal.note[l]} accessibilityState={{ expanded: showNotes }} style={s.link}
        onPress={() => setShowNotes(!showNotes)} disabled={dictating}>
        <AppText variant="control" style={s.red}>{showNotes ? '−' : '+'} {meal.note[l]}</AppText>
      </Press>
      {showNotes && <DeliveryInstructions deliveryNote={note} chooseNote={value => {
        setNote(value);
        chooseNote(deliveryNote);
      }} />}
    </>}
    {step.id === 'tip' && <Bill session={session} />}
  </StepScreen>;
}

export function FoodScreen({ step }: { step: ChooseStep | ReviewStep }) {
  const { session, language: l, attempt } = usePractice();
  const { fontScale, height } = useWindowDimensions();
  const compactFooter = fontScale >= 1.3 || height < 710;
  const { goOn } = usePracticeNav();
  if (step.kind === 'review' || step.id === 'quantity') return <Cart />;
  if (step.id === 'restaurant') return <StepScreen id={step.id} title={step.title[l]}><Nearby /></StepScreen>;
  if (step.id !== 'dish') return <ChoiceSheet key={step.id} step={step} />;
  const c = session.choices;
  const bill = foodBill(c);
  const fees = formatInr(bill.delivery + bill.packing);
  const breakdown = formatInr(bill.items) + ' + ' + fees + ' ' + meal.fees[l] + (bill.tip ? ' + ' + formatInr(bill.tip) + ' ' + meal.tip[l] : '');
  const item = c.dish ? c.quantity + ' × ' + describe('dish', c.dish, attempt, l) : '';
  const total = formatInr(bill.total);
  return <StepScreen id={step.id} header={<RestaurantHeader />} title={describe('restaurant', c.restaurant, attempt, l)}
    footerShown={!!c.dish} footer={<Pointed at="done" room={3}>
      {compactFooter ? <Button testID="food-next-dish" disabled={!c.dish} onPress={() => goOn('dish')}
        label={meal.cart[l] + ' · ' + total} /> : <>
        <View style={s.row}>
          <AppText variant="control" style={s.grow} accessibilityLiveRegion="polite">{item}</AppText>
          <AppText variant="lead">{total}</AppText>
        </View>
        <Press testID="food-next-dish" label={[item, breakdown, total, meal.cart[l]].join(', ')}
          disabled={!c.dish} onPress={() => goOn('dish')} style={[s.row, s.primary]}>
          <SymbolView name={{ ios: 'bag', android: 'shopping_bag', web: 'shopping_bag' }} size={22} tintColor="white" />
          <AppText variant="small" style={[s.white, s.grow]}>{breakdown}</AppText>
          <AppText variant="control" style={s.white}>{meal.cart[l]} ›</AppText>
        </Press>
      </>}
    </Pointed>}>
    <Menu />
    {compactFooter && !!c.dish && <AppText>{item} · {breakdown}</AppText>}
  </StepScreen>;
}

const s = StyleSheet.create({
  edit: { minHeight: layout.touch, paddingVertical: 4 },
  group: { gap: 10 },
  end: { textAlign: 'right', flexShrink: 1 },
  primary: { backgroundColor: spice, borderRadius: 13, minHeight: 56, paddingHorizontal: 14, paddingVertical: 7 },
  backdrop: { padding: 12 },
  grow: { flex: 1, minWidth: 0 },
  vertical: { alignItems: 'flex-start', gap: 4 },
  stack: { gap: 16 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  search: { flexDirection: 'row', gap: 9, alignItems: 'center', paddingHorizontal: 12, borderRadius: 14, backgroundColor: 'white', borderWidth: 1, borderColor: '#D9DAE1' },
  input: { ...type.body, paddingVertical: 6, flex: 1, minWidth: 0, minHeight: layout.touch },
  target: { minWidth: layout.touch, minHeight: layout.touch, alignItems: 'center', justifyContent: 'center' },
  link: { minHeight: layout.touch, justifyContent: 'center', alignSelf: 'flex-start' },
  place: { backgroundColor: 'white', borderRadius: 19, borderWidth: 1, borderColor: '#E5E5EA' },
  placeBody: { padding: 13, gap: 3 },
  rating: { color: 'white', backgroundColor: green, paddingHorizontal: 8, borderRadius: 8, overflow: 'hidden' },
  hero: { width: '100%', height: 124 },
  card: { padding: 11, borderRadius: 17, gap: 8, backgroundColor: 'white', borderWidth: 1, borderColor: '#E8E8EC' },
  banner: { backgroundColor: colors.ink },
  white: { color: colors.card },
  shade: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: 'rgba(28,15,9,0.7)', paddingVertical: 8, paddingRight: 12 },
  meta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  dish: { paddingVertical: 8, borderBottomWidth: 1, borderColor: '#D9CDD1', gap: 10 },
  dishRow: { flexDirection: 'row', alignItems: 'center' },
  diet: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  mark: { width: 17, height: 17, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: green },
  triangle: { borderBottomWidth: 9, borderLeftWidth: 5, borderRightWidth: 5, borderColor: 'transparent', borderBottomColor: '#90421F' },
  copy: { gap: 3 },
  picture: { alignItems: 'center', alignSelf: 'center', maxWidth: '100%' },
  thumb: { width: 144, height: 118, borderRadius: 16, marginBottom: -28 },
  mini: { width: 50, height: 50, borderRadius: 12 },
  filter: { minHeight: layout.touch, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 10, paddingHorizontal: 6 },
  track: { width: 40, height: 24, borderRadius: 12, padding: 3, backgroundColor: colors.muted },
  trackOn: { backgroundColor: green },
  knob: { width: 18, height: 18, borderRadius: 9, backgroundColor: colors.card },
  knobOn: { alignSelf: 'flex-end' },
  filterOn: { backgroundColor: '#E3F6EB', borderColor: green },
  add: { minWidth: 128, minHeight: layout.touch, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1, borderColor: spice, backgroundColor: '#FFF6F0' },
  counter: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, borderColor: spice, backgroundColor: '#FFF6F0', gap: 5 },
  muted: { color: colors.muted },
  red: { color: spice },
  green: { color: green },
  rule: { borderTopWidth: 1, borderColor: '#E5E5EA', paddingTop: 10 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13, borderRadius: 13, borderWidth: 1, borderColor: '#D9DAE1' },
  active: { backgroundColor: '#FFF6F0', borderColor: spice },
});
