import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Keyboard, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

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
      header={catalog || detail ? <ShopHeader query={query} setQuery={catalog ? setQuery : undefined} /> : undefined}
      footer={
        <Pointed at="done">
          <Button
            label={label?.[language] ?? ''}
            disabled={!comparison && (selected === undefined || (catalog && !results.includes(product)))}
            onPress={comparison ? back : () => goOn(step.id)}
          />
        </Pointed>
      }>
      {catalog ? <Catalog setQuery={setQuery} results={results} /> : detail ? (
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

function ShopHeader({ query, setQuery }: { query: string; setQuery?: (value: string) => void }) {
  const { language, activity } = usePractice();
  const { back } = usePracticeNav();
  const t = useStrings();
  const icon = <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={layout.icon} tintColor={colors.action} />;
  return (
    <View style={styles.masthead}>
      <View style={styles.headerRow}>
        <Press label={t.back} onPress={back} style={styles.clear}>
          <SymbolView name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} size={layout.icon} tintColor={colors.action} />
        </Press>
        <AppText variant="control" accessibilityRole="header" style={styles.shrink}>{shop.name[language]}</AppText>
      </View>
      <Pointed at="search" corner={radius.full} room={3}>
        {setQuery ? <View style={styles.search}>
          {icon}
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
        </View> : (
          <Press label={shop.back[language]} onPress={back} style={styles.search}>
            {icon}
            <AppText style={styles.shrink}>{shop.search[language]}</AppText>
          </Press>
        )}
      </Pointed>
    </View>
  );
}

function Catalog({ setQuery, results }: {
  setQuery: (value: string) => void; results: ProductId[];
}) {
  const { session, caption, dispatch, language, activity } = usePractice();
  const large = useWindowDimensions().fontScale >= 1.5;
  return (
    <>
      <View style={styles.section}>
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
      </View>
      <Pointed at="choices" style={styles.section}>
        <AppText variant="lead" accessibilityRole="header">{shop.results[language]}</AppText>
        {results.length === 0 && (
          <Press label={shop.explain[language].replace('{part}', shop.search[language])}
            style={styles.fact} onPress={() => {
              Keyboard.dismiss();
              dispatch({ type: 'say', about: 'searchHelp' });
            }}>
            <AppText style={styles.shrink} aria-live="polite">{shop.noResults[language]}</AppText>
            <SymbolView name={{ ios: 'speaker.wave.2', android: 'volume_up', web: 'volume_up' }} size={layout.icon} tintColor={colors.action} />
          </Press>
        )}
        <View style={styles.grid}>
          {results.map(id => {
            const item = products[id];
            const selected = session.choices.product === id;
            return (
              <Highlight key={id} style={large ? styles.fullTile : styles.gridTile} on={caption?.highlight?.field === 'product' && caption.highlight.value === id}>
                <Press
                  selected={selected}
                  label={[item.name[language], formatInr(item.price), item.rating[language]].join(', ')}
                  style={[styles.catalogCard, selected && styles.selected]}
                  onPress={() => {
                    Keyboard.dismiss();
                    dispatch({ type: 'choose', field: 'product', value: id });
                  }}>
                  <ProductPhoto id={id} tile />
                  <View style={styles.catalogWords}>
                    <View style={styles.catalogTitle}>
                      <AppText variant="control" style={styles.shrink}>{item.name[language]}</AppText>
                      <Radio selected={selected} />
                    </View>
                    <AppText variant="title">{formatInr(item.price)}</AppText>
                    <AppText variant="small" style={styles.crossedOut}>{formatInr(item.previous)}</AppText>
                    <Rating text={item.rating[language]} />
                  </View>
                </Press>
              </Highlight>
            );
          })}
        </View>
      </Pointed>
    </>
  );
}

function ProductDetails({ id, step }: { id: ProductId; step: ChooseStep }) {
  const { session, language, caption, dispatch } = usePractice();
  const item = products[id];
  function fact(key: typeof shopDetails[number][1]) {
    const value = key === 'price' ? formatInr(item.price) : item[key][language];
    const words = (
      <View style={styles.words}>
        {key !== 'rating' && <AppText variant="control">{shop[key][language]}</AppText>}
        {key === 'rating' ? <Rating text={value} /> : <AppText variant={key === 'price' ? 'display' : 'body'}>{value}</AppText>}
        {key === 'price' && <AppText variant="small">
          {shop.oldPrice[language]} <AppText variant="small" style={styles.crossedOut}>{formatInr(item.previous)}</AppText>
        </AppText>}
      </View>
    );
    return (
      <Pointed at={key === 'fabric' ? 'details' : key} room={3}>
        <Press
          label={`${shop.explain[language].replace('{part}', shop[key][language])}, ${value}`}
          style={styles.fact}
          onPress={() => dispatch({ type: 'say', about: id === 'silk' ? `silk-${key}` : key })}>
          {words}
          <SymbolView name={{ ios: 'speaker.wave.2', android: 'volume_up', web: 'volume_up' }} size={layout.icon} tintColor={colors.action} />
        </Press>
      </Pointed>
    );
  }
  return (
    <>
      <View>
        <AppText variant="title" accessibilityRole="header">{item.name[language]}</AppText>
        {fact('rating')}
      </View>
      <ProductPhoto id={id} rose={session.choices.colour === 'rose'} />
      {id === 'cotton' && (
        <Pointed at="choices" style={styles.section}>
          <AppText variant="lead" accessibilityRole="header">{shop.colour[language]}</AppText>
          <View style={styles.grid}>
            {step.options.map(option => {
              const selected = session.choices.colour === option.id;
              return (
                <Highlight key={option.id} style={styles.variantTile} on={caption?.highlight?.field === 'colour' && caption.highlight.value === option.id}>
                  <Press label={option.label[language]} selected={selected} style={[styles.variant, selected && styles.selected]}
                    onPress={() => dispatch({ type: 'choose', field: step.field, value: option.id })}>
                    <ProductPhoto id={id} swatch rose={option.id === 'rose'} />
                    <AppText variant="control" style={styles.shrink}>{option.label[language]}</AppText>
                    <Radio selected={selected} />
                  </Press>
                </Highlight>
              );
            })}
          </View>
        </Pointed>
      )}
      <View style={styles.facts}>
        {fact('price')}
        {fact('delivery')}
        {fact('returns')}
      </View>
      <View style={styles.facts}>
        <AppText variant="lead" accessibilityRole="header">{shop.productDetails[language]}</AppText>
        {fact('fabric')}
      </View>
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

function ProductPhoto({ id, small, rose, tile, swatch }: {
  id: ProductId; small?: boolean; rose?: boolean; tile?: boolean; swatch?: boolean;
}) {
  return (
    <Image
      accessible={false}
      source={photos[id === 'silk' ? 'silk' : rose ? 'rose' : 'blue']}
      contentFit="cover"
      style={small ? styles.thumbnail : swatch ? styles.variantPhoto : tile ? styles.tilePhoto : styles.photo}
    />
  );
}

function Rating({ text }: { text: string }) {
  return <AppText variant="small"><AppText variant="control" style={styles.star}>★ </AppText>{text}</AppText>;
}

function Radio({ selected }: { selected: boolean }) {
  return <View aria-hidden style={[styles.radio, selected && styles.radioSelected]} />;
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  masthead: { backgroundColor: colors.actionSoft, borderRadius: radius.tile, padding: spacing.sm },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  shrink: { flexShrink: 1 },
  search: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md,
    minHeight: layout.touch, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderRadius: radius.full,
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
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  gridTile: { flexGrow: 1, flexBasis: '44%', maxWidth: '50%', minWidth: 0 },
  fullTile: { width: '100%' },
  catalogCard: {
    flex: 1, overflow: 'hidden', backgroundColor: colors.page,
    borderWidth: 1, borderColor: colors.page, borderRadius: radius.card,
  },
  catalogWords: { padding: spacing.sm },
  catalogTitle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs },
  star: { color: colors.shopRating },
  thumbnail: { width: layout.shopThumbnail, height: layout.shopThumbnail, borderRadius: radius.control, backgroundColor: colors.page },
  photo: { width: '100%', aspectRatio: 1, borderRadius: radius.tile, backgroundColor: colors.page },
  tilePhoto: { width: '100%', aspectRatio: 1, backgroundColor: colors.page },
  variantTile: { flexGrow: 1, flexBasis: '44%' },
  variant: {
    flex: 1, minHeight: layout.touch, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm,
    padding: spacing.sm, borderRadius: radius.control, borderWidth: 1, borderColor: colors.line,
  },
  variantPhoto: { width: layout.touch, height: layout.touch, borderRadius: radius.control, backgroundColor: colors.page },
  selected: { backgroundColor: colors.actionSoft, borderColor: colors.action },
  words: { flexGrow: 1, flexShrink: 1, flexBasis: 100 },
  facts: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line, paddingTop: spacing.sm },
  fact: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: layout.touch, paddingVertical: spacing.sm },
  crossedOut: { textDecorationLine: 'line-through' },
  option: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.md, minHeight: layout.touch },
  radio: { width: 20, height: 20, borderWidth: 1, borderColor: colors.line, borderRadius: radius.full },
  radioSelected: { borderWidth: 6, borderColor: colors.action },
  summaryRow: {
    flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md, paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line,
  },
  edit: { minHeight: layout.touch, justifyContent: 'center', paddingHorizontal: spacing.sm },
  editText: { color: colors.action, textDecorationLine: 'underline' },
});
