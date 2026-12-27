import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Highlight, Pointed } from '@/components/highlight';
import { Press } from '@/components/press';
import { useStrings } from '@/i18n/language';
import type { Attempt } from '@/recipe/attempt';
import { fill, formatInr, purchaseDetails } from '@/recipe/describe';
import { currentProduct, matchingProducts, productIds, products, shop, shopDetails, type ProductId } from '@/recipe/shopping';
import type { ChooseStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { StepScreen } from '@/screens/practice/step-screen';
import { totalInr, type Session } from '@/session/session';
import { colors, layout, radius, spacing, type } from '@/theme';

const photos = {
  blue: require('@/assets/images/shopping/cotton-blue.jpg'),
  rose: require('@/assets/images/shopping/cotton-rose.jpg'),
  silk: require('@/assets/images/shopping/silk.jpg'),
};

export function ShoppingChooseScreen({ step }: { step: ChooseStep }) {
  const { session, language } = usePractice();
  const { back, goOn } = usePracticeNav();
  const [query, setQuery] = useState('');
  const selected = session.choices[step.field];
  const product = currentProduct(session.choices.product);
  const catalog = step.id === 'product';
  const detail = step.id === 'colour';
  const comparison = detail && product === 'silk';
  const results = matchingProducts(query);
  const label = comparison ? shop.back : step.id === 'method'
    ? selected === 'upi' ? shop.pay : shop.place : step.next;

  return (
    <StepScreen
      id={step.id}
      title={detail ? products[product].name[language] : step.title[language]}
      footer={
        <Pointed at="done">
          <Button
            label={label?.[language] ?? ''}
            disabled={!comparison && (selected === undefined || (catalog && !results.includes(product)))}
            onPress={comparison ? back : () => goOn(step.id)}
          />
        </Pointed>
      }>
      {catalog ? <Catalog query={query} setQuery={setQuery} results={results} /> : detail ? (
        <ProductDetails id={product} step={step} />
      ) : (
        <>
          {step.id !== 'delivery' && <ShopOrderSummary reviewing={step.id === 'method'} cart={step.id === 'quantity'} />}
          <Pointed at="choices" style={styles.section}>
            {step.id !== 'delivery' && <AppText variant="lead" accessibilityRole="header">{step.label[language]}</AppText>}
            <Options step={step} />
          </Pointed>
          {step.id === 'quantity' && <OrderTotal />}
        </>
      )}
    </StepScreen>
  );
}

function Catalog({ query, setQuery, results }: {
  query: string; setQuery: (value: string) => void; results: ProductId[];
}) {
  const { session, caption, dispatch, language, activity } = usePractice();
  return (
    <>
      <Pointed at="search" style={styles.section}>
        <View style={styles.search}>
          <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={layout.icon} tintColor={colors.action} />
          <TextInput
            accessibilityLabel={shop.search[language]}
            placeholder={shop.search[language]}
            placeholderTextColor={colors.muted}
            value={query}
            onChangeText={value => { activity(); setQuery(value); }}
            onSubmitEditing={Keyboard.dismiss}
            returnKeyType="search"
            autoCorrect={false}
            maxLength={60}
            style={styles.input}
          />
          {!!query && (
            <Press label={shop.clear[language]} onPress={() => { activity(); setQuery(''); }} style={styles.clear}>
              <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={layout.icon} tintColor={colors.ink} />
            </Press>
          )}
        </View>
        <AppText variant="small">{shop.suggestions[language]}</AppText>
        <View style={styles.chips}>
          {productIds.map(id => (
            <Press key={id} label={products[id].name[language]} style={styles.chip} onPress={() => {
              activity();
              setQuery(products[id].name[language]);
              Keyboard.dismiss();
            }}>
              <AppText variant="control">{products[id].name[language]}</AppText>
            </Press>
          ))}
        </View>
      </Pointed>
      <Pointed at="choices" style={styles.section}>
        <AppText variant="lead" accessibilityRole="header">{shop.results[language]}</AppText>
        {results.length === 0 && <AppText aria-live="polite">{shop.noResults[language]}</AppText>}
        {results.map(id => {
          const item = products[id];
          const selected = session.choices.product === id;
          return (
            <Highlight key={id} on={caption?.highlight?.field === 'product' && caption.highlight.value === id}>
              <Press
                selected={selected}
                label={[item.name[language], formatInr(item.price), item.rating[language]].join(', ')}
                style={[styles.card, styles.product, selected && styles.selected]}
                onPress={() => {
                  Keyboard.dismiss();
                  dispatch({ type: 'choose', field: 'product', value: id });
                }}>
                <ProductPhoto id={id} small />
                <View style={styles.words}>
                  <AppText variant="lead">{item.name[language]}</AppText>
                  <AppText variant="control">{formatInr(item.price)}</AppText>
                  <AppText variant="small">★ {item.rating[language]}</AppText>
                </View>
                <Radio selected={selected} />
              </Press>
            </Highlight>
          );
        })}
      </Pointed>
    </>
  );
}

function ProductDetails({ id, step }: { id: ProductId; step: ChooseStep }) {
  const { session, language, dispatch } = usePractice();
  const item = products[id];
  return (
    <>
      <ProductPhoto id={id} rose={session.choices.colour === 'rose'} />
      <View style={styles.section}>
        {shopDetails.map(([point, key]) => {
          const value = key === 'price' ? formatInr(item.price) : item[key][language];
          const words = (
            <View style={styles.words}>
              <AppText variant="control">{shop[key][language]}</AppText>
              <AppText>{key === 'rating' ? '★ ' : ''}{value}</AppText>
              {key === 'price' && <AppText variant="small" style={styles.crossedOut}>
                {shop.oldPrice[language]} {formatInr(item.previous)}
              </AppText>}
            </View>
          );
          return (
            <Pointed key={key} at={point} room={3}>
              {id === 'cotton' ? (
                <Press
                  label={`${shop.explain[language].replace('{part}', shop[key][language])}, ${value}`}
                  style={[styles.card, styles.explanation]}
                  onPress={() => dispatch({ type: 'say', about: key })}>
                  {words}
                  <SymbolView name={{ ios: 'speaker.wave.2', android: 'volume_up', web: 'volume_up' }} size={layout.icon} tintColor={colors.action} />
                </Press>
              ) : <View style={styles.card}>{words}</View>}
            </Pointed>
          );
        })}
      </View>
      {id === 'cotton' && (
        <Pointed at="choices" style={styles.section}>
          <AppText variant="lead" accessibilityRole="header">{shop.colour[language]}</AppText>
          <Options step={step} />
        </Pointed>
      )}
    </>
  );
}

function Options({ step }: { step: ChooseStep }) {
  const { session, attempt, caption, language, dispatch } = usePractice();
  const amount = formatInr(totalInr(session, attempt));
  return step.options.map(option => {
    const selected = option.id === session.choices[step.field];
    const detail = step.id === 'method'
      ? fill(option.id === 'cod' ? shop.cashDue : shop.upiDue, language, { total: amount })
      : option.detail?.[language];
    const point = step.id === 'method' ? option.id === 'cod' ? 'cash' : 'online' : '';
    return (
      <Pointed key={option.id} at={point} room={4}>
        <Highlight on={caption?.highlight?.field === step.field && caption.highlight.value === option.id}>
          <Press
            label={[option.label[language], detail].filter(Boolean).join(', ')}
            selected={selected}
            style={[styles.card, styles.option, selected && styles.selected]}
            onPress={() => dispatch({ type: 'choose', field: step.field, value: option.id })}>
            {step.id === 'colour' && (
              <View aria-hidden style={[styles.swatch, { backgroundColor: option.id === 'rose' ? colors.shopRose : colors.shopBlue }]} />
            )}
            <View style={styles.words}>
              <AppText variant="control">{option.label[language]}</AppText>
              {detail && <AppText variant="small">{detail}</AppText>}
            </View>
            <Radio selected={selected} />
          </Press>
        </Highlight>
      </Pointed>
    );
  });
}

export function ShopOrderSummary({ reviewing, cart, order }: {
  reviewing?: boolean; cart?: boolean; order?: { attempt: Attempt; session: Session };
}) {
  const current = usePractice();
  const { session, attempt } = order ?? current;
  const { language, caption } = current;
  const { returnTo } = usePracticeNav();
  const t = useStrings();
  const summary = purchaseDetails(attempt, session.choices, language);
  const productId = currentProduct(session.choices.product);
  const item = products[productId];
  const amount = formatInr(totalInr(session, attempt));

  return (
    <Pointed at="details" style={[styles.card, styles.section]}>
      <View style={styles.product}>
        <ProductPhoto id={productId} small rose={session.choices.colour === 'rose'} />
        <View style={styles.words}>
          <AppText variant="lead">{item.name[language]}</AppText>
          <AppText variant="small">{formatInr(item.price)}</AppText>
        </View>
      </View>
      {summary.filter(({ id }) => cart ? id === 'colour' : id !== 'product' && id !== 'method').map(row => {
        const { id, value, detail } = row;
        const label = id === 'colour' ? shop.selectedColour[language]
          : id === 'quantity' ? shop.selectedQuantity[language] : row.label;
        return <Highlight key={id} on={!!reviewing && caption?.highlight?.field === id}>
          <View style={styles.summaryRow}>
            <View style={styles.words}>
              <AppText variant="small">{label}</AppText>
              <AppText variant="control">{value}</AppText>
              {detail && <AppText variant="small">{detail}</AppText>}
            </View>
            {reviewing && (
              <Press label={`${label}, ${t.change}`} style={styles.edit} onPress={() => returnTo(id)}>
                <AppText variant="control" style={styles.editText}>{t.change}</AppText>
              </Press>
            )}
          </View>
        </Highlight>;
      })}
      {!cart && <OrderTotal order={order} />}
      {order && session.choices.method && (
        <AppText variant="control">
          {session.choices.method === 'cod' ? fill(shop.cashDue, language, { total: amount })
            : session.orderPlaced ? shop.upiPaid[language] : fill(shop.upiDue, language, { total: amount })}
        </AppText>
      )}
    </Pointed>
  );
}

function OrderTotal({ order }: { order?: { attempt: Attempt; session: Session } }) {
  const current = usePractice();
  const { session, attempt } = order ?? current;
  const { language } = current;
  return (
    <Pointed at="price" room={4} style={styles.summaryRow}>
      <View style={styles.words}>
        <AppText variant="control">{shop.total[language]}</AppText>
        <AppText variant="small">{shop.free[language]}</AppText>
      </View>
      <AppText variant="title">{formatInr(totalInr(session, attempt))}</AppText>
    </Pointed>
  );
}

function ProductPhoto({ id, small, rose }: { id: ProductId; small?: boolean; rose?: boolean }) {
  return (
    <Image
      accessible={false}
      source={photos[id === 'silk' ? 'silk' : rose ? 'rose' : 'blue']}
      contentFit="cover"
      style={small ? styles.thumbnail : styles.photo}
    />
  );
}

function Radio({ selected }: { selected: boolean }) {
  return <View aria-hidden style={[styles.radio, selected && styles.radioSelected]} />;
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  search: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md,
    backgroundColor: colors.page, borderWidth: 1, borderColor: colors.line, borderRadius: radius.control,
  },
  input: { ...type.body, flex: 1, minWidth: 0, minHeight: layout.touch },
  clear: { minHeight: layout.touch, minWidth: layout.touch, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: layout.touch, justifyContent: 'center', paddingHorizontal: spacing.md,
    backgroundColor: colors.actionSoft, borderRadius: radius.full,
  },
  card: {
    backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line,
    borderRadius: radius.card, borderCurve: 'continuous', padding: spacing.md,
  },
  product: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.md },
  thumbnail: { width: layout.shopThumbnail, height: layout.shopThumbnail, borderRadius: radius.control, backgroundColor: colors.page },
  photo: { width: '100%', aspectRatio: 1.25, borderRadius: radius.card, backgroundColor: colors.page },
  selected: { backgroundColor: colors.actionSoft, borderColor: colors.action },
  words: { flexGrow: 1, flexShrink: 1, flexBasis: 100 },
  explanation: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  crossedOut: { textDecorationLine: 'line-through' },
  option: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.md, minHeight: layout.touch },
  swatch: { height: layout.icon, width: layout.icon, borderRadius: radius.full },
  radio: { width: 20, height: 20, borderWidth: 1, borderColor: colors.line, borderRadius: radius.full },
  radioSelected: { borderWidth: 6, borderColor: colors.action },
  summaryRow: {
    flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md, paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line,
  },
  edit: { minHeight: layout.touch, justifyContent: 'center', paddingHorizontal: spacing.sm },
  editText: { color: colors.action, textDecorationLine: 'underline' },
});
