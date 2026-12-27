import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Keyboard, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Highlight, Pointed } from '@/components/highlight';
import { Press } from '@/components/press';
import { fill, formatInr } from '@/recipe/describe';
import { matchingProducts, productIds, products, shop } from '@/recipe/shopping';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { Price, Rating, SareePhoto, ShopHeader } from '@/screens/practice/steps/shopping-presentation';
import { StepScreen } from '@/screens/practice/step-screen';
import { colors, layout, radius, spacing, type } from '@/theme';

const sortKeys = ['featured', 'priceLow', 'priceHigh'] as const;
type Sort = typeof sortKeys[number];

export function ShoppingCatalog() {
  const { caption, dispatch, language, activity } = usePractice();
  const { open } = usePracticeNav();
  const { width, fontScale } = useWindowDimensions();
  const singleColumn = fontScale >= 1.5 || width < 330;
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('featured');
  const [sortOpen, setSortOpen] = useState(false);
  const browsing = query.trim() === '';
  const results = matchingProducts(query);
  if (sort !== 'featured') {
    results.sort((first, second) => {
      const difference = products[first].price - products[second].price;
      return sort === 'priceLow' ? difference : -difference;
    });
  }
  const resultCount = results.length === 1 ? shop.oneResult[language]
    : fill(shop.resultCount, language, { count: String(results.length) });

  function searchFor(value: string) {
    activity();
    setQuery(value);
    setSortOpen(false);
    Keyboard.dismiss();
  }

  return (
    <StepScreen id="product" title={shop.name[language]} header={(
      <ShopHeader title={shop.name[language]}>
        <Pointed at="search" corner={radius.control} room={3} style={styles.searchArea}>
          <View style={styles.search}>
            <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={layout.icon} tintColor={colors.shopAction} aria-hidden />
            <TextInput
              accessibilityLabel={shop.search[language]}
              placeholder={shop.search[language]}
              placeholderTextColor={colors.muted}
              value={query}
              onChangeText={value => { activity(); setQuery(value); }}
              onSubmitEditing={() => searchFor(query.trim())}
              returnKeyType="search"
              autoCorrect={false}
              maxLength={60}
              style={styles.input}
            />
            {!!query && (
              <Press label={shop.clear[language]} onPress={() => searchFor('')} style={styles.iconButton}>
                <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={layout.icon} tintColor={colors.shopInk} />
              </Press>
            )}
          </View>
        </Pointed>
      </ShopHeader>
    )}>
      {browsing && (
        <Press label={shop.browse[language]} onPress={() => searchFor(shop.searchTerm[language])} style={styles.feature}>
          <View style={styles.featureWords}>
            <AppText variant="title" style={styles.ink}>{shop.collection[language]}</AppText>
            <View style={styles.featureLink}>
              <AppText variant="control" style={styles.link}>{shop.browse[language]}</AppText>
              <SymbolView name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }}
                size={layout.icon} tintColor={colors.shopAction} aria-hidden />
            </View>
          </View>
          {!singleColumn && <SareePhoto id="cotton" rose style={styles.featurePhoto} />}
        </Press>
      )}
      <View style={styles.section}>
        <AppText variant="small">{shop.suggestions[language]}</AppText>
        <View style={styles.chips}>
          {!browsing && (
            <Press label={shop.all[language]} style={styles.chip} onPress={() => searchFor('')}>
              <AppText variant="control" style={styles.ink}>{shop.all[language]}</AppText>
            </Press>
          )}
          {productIds.map(id => {
            const name = products[id].name[language];
            const active = query === name;
            return (
              <Press key={id} label={name} selected={active} style={[styles.chip, active && styles.activeChip]}
                onPress={() => searchFor(active ? '' : name)}>
                <AppText variant="control" style={styles.ink}>{name}</AppText>
              </Press>
            );
          })}
        </View>
      </View>
      <Pointed at="choices" style={styles.section}>
        <View style={styles.resultsHeader}>
          <View style={styles.resultsWords}>
            <AppText variant="lead" accessibilityRole="header" style={styles.ink}>{shop.results[language]}</AppText>
            <AppText variant="small" accessibilityLiveRegion="polite">{resultCount}</AppText>
          </View>
          {results.length > 1 && (
            <Press label={`${shop.sort[language]}, ${shop[sort][language]}`} accessibilityState={{ expanded: sortOpen }}
              onPress={() => setSortOpen(!sortOpen)} style={[styles.chip, styles.sortButton]}>
              <SymbolView name={{ ios: 'arrow.up.arrow.down', android: 'sort', web: 'sort' }}
                size={layout.icon} tintColor={colors.shopAction} aria-hidden />
              <AppText variant="small" style={styles.link}>{shop.sort[language]}</AppText>
            </Press>
          )}
        </View>
        {sortOpen && results.length > 1 && (
          <View style={styles.chips}>
            {sortKeys.map(key => (
              <Press key={key} label={shop[key][language]} selected={key === sort}
                style={[styles.chip, key === sort && styles.activeChip]}
                onPress={() => { activity(); setSort(key); setSortOpen(false); }}>
                <AppText variant="small" style={styles.ink}>{shop[key][language]}</AppText>
              </Press>
            ))}
          </View>
        )}
        {!results.length && (
          <View style={styles.empty}>
            <AppText accessibilityLiveRegion="polite">{shop.noResults[language]}</AppText>
            <Press
              label={shop.explain[language].replace('{part}', shop.search[language])}
              style={styles.searchHelp}
              onPress={() => { Keyboard.dismiss(); dispatch({ type: 'say', about: 'searchHelp' }); }}>
              <SymbolView name={{ ios: 'speaker.wave.2', android: 'volume_up', web: 'volume_up' }}
                size={layout.icon} tintColor={colors.shopAction} aria-hidden />
              <AppText variant="control" style={styles.searchHelpLabel}>
                {shop.explain[language].replace('{part}', shop.search[language])}
              </AppText>
            </Press>
            <Button secondary label={shop.clear[language]} onPress={() => searchFor('')} />
          </View>
        )}
        <View style={styles.grid}>
          {results.map(id => {
            const item = products[id];
            const highlighted = caption?.highlight?.field === 'product' && caption.highlight.value === id;
            return (
              <Highlight key={id} style={singleColumn ? styles.fullTile : styles.gridTile} on={highlighted}>
                <Press
                  label={[item.name[language], formatInr(item.price), item.rating[language], shop.view[language]].join(', ')}
                  style={styles.card}
                  onPress={() => {
                    Keyboard.dismiss();
                    dispatch({ type: 'choose', field: 'product', value: id });
                    open('colour');
                  }}>
                  <SareePhoto id={id} style={styles.cardPhoto} />
                  <View style={styles.cardBody}>
                    <AppText variant="control" style={styles.ink}>{item.name[language]}</AppText>
                    <Price price={item.price} previous={item.previous} />
                    <Rating text={item.rating[language]} />
                  </View>
                </Press>
              </Highlight>
            );
          })}
        </View>
      </Pointed>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  searchArea: { margin: spacing.xs },
  search: {
    minHeight: layout.touch, flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    paddingLeft: spacing.md, paddingRight: spacing.xs,
    backgroundColor: colors.shopPaper, borderWidth: 1, borderColor: colors.shopRule, borderRadius: radius.control,
  },
  input: { ...type.body, color: colors.shopInk, flex: 1, minWidth: 0, minHeight: layout.touch },
  iconButton: { minWidth: layout.touch, minHeight: layout.touch, alignItems: 'center', justifyContent: 'center' },
  feature: {
    flexDirection: 'row', minHeight: layout.shopBannerMinHeight, backgroundColor: colors.shopCream,
    borderRadius: radius.card, borderCurve: 'continuous',
  },
  featureWords: { flex: 1, justifyContent: 'center', padding: spacing.lg, gap: spacing.sm },
  featurePhoto: { width: '48%' },
  featureLink: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexWrap: 'wrap' },
  ink: { color: colors.shopInk },
  link: { color: colors.shopAction },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: layout.touch, justifyContent: 'center', paddingHorizontal: spacing.md,
    borderWidth: 1, borderColor: colors.shopRule, borderRadius: radius.full, backgroundColor: colors.card,
  },
  activeChip: { borderColor: colors.shopAction, backgroundColor: colors.shopAccent },
  resultsHeader: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  resultsWords: { flexShrink: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: spacing.sm },
  sortButton: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  empty: { padding: spacing.lg, gap: spacing.md, borderColor: colors.shopRule, borderWidth: 1, borderRadius: radius.card },
  searchHelp: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: layout.touch },
  searchHelpLabel: { flexShrink: 1, color: colors.shopAction },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  gridTile: { flexGrow: 1, flexBasis: '46%', maxWidth: '50%', minWidth: 0 },
  fullTile: { width: '100%' },
  card: { flex: 1, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.shopRule, borderRadius: radius.card },
  cardPhoto: { width: '100%', aspectRatio: 1.08 },
  cardBody: { padding: spacing.md, gap: spacing.xs },
});
