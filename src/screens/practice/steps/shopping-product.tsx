import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Highlight, Pointed } from '@/components/highlight';
import { Press } from '@/components/press';
import { formatInr } from '@/recipe/describe';
import { products, shop, shopDetails, type ProductId } from '@/recipe/shopping';
import type { ChooseStep } from '@/recipe/types';
import { usePractice } from '@/screens/practice/provider';
import { Price, Rating, SareePhoto } from '@/screens/practice/steps/shopping-presentation';
import { colors, layout, radius, spacing } from '@/theme';

export function ShoppingProduct({ id, step }: { id: ProductId; step: ChooseStep }) {
  const { session, language, caption, dispatch, activity } = usePractice();
  const [closeUp, setCloseUp] = useState(false);
  const item = products[id];
  const rose = session.choices.colour === 'rose';

  function fact(key: typeof shopDetails[number][1]) {
    const value = key === 'price' ? formatInr(item.price) : item[key][language];
    const words = key === 'price' ? (
      <Price price={item.price} previous={item.previous} previousLabel={shop.oldPrice[language]} />
    ) : key === 'rating' ? (
      <Rating text={value} />
    ) : (
      <>
        <AppText variant="control" style={styles.ink}>{shop[key][language]}</AppText>
        <AppText style={styles.ink}>{value}</AppText>
      </>
    );
    return (
      <Pointed at={key === 'fabric' ? 'details' : key} room={3}>
        <Press
          label={`${shop.explain[language].replace('{part}', shop[key][language])}, ${value}`}
          style={styles.fact}
          onPress={() => dispatch({ type: 'say', about: id === 'silk' ? `silk-${key}` : key })}>
          <View style={styles.factWords}>{words}</View>
          <SymbolView name={{ ios: 'speaker.wave.2', android: 'volume_up', web: 'volume_up' }}
            size={layout.icon} tintColor={colors.shopAction} aria-hidden />
        </Press>
      </Pointed>
    );
  }

  return (
    <>
      <View style={styles.gallery}>
        <View accessible accessibilityRole="image" accessibilityLabel={
          `${item.name[language]}, ${shop[closeUp ? 'fabricPhoto' : 'fullPhoto'][language]}`
        }>
          <SareePhoto id={id} rose={rose} detail={closeUp} style={styles.heroPhoto} />
        </View>
        <View style={styles.galleryTabs}>
          {([false, true] as const).map(detail => {
            const label = shop[detail ? 'fabricPhoto' : 'fullPhoto'][language];
            return (
              <Press key={label} label={label} selected={closeUp === detail}
                style={[styles.galleryTab, closeUp === detail && styles.selected]}
                onPress={() => { activity(); setCloseUp(detail); }}>
                <SareePhoto id={id} rose={rose} detail={detail} style={styles.galleryThumbnail} />
                <AppText variant="small" style={styles.ink}>{label}</AppText>
              </Press>
            );
          })}
        </View>
      </View>
      <View style={styles.panel}>
        <AppText variant="title" accessibilityRole="header" style={styles.ink}>{item.name[language]}</AppText>
        {fact('rating')}
        {fact('price')}
      </View>
      {id === 'cotton' && (
        <Pointed at="choices" style={styles.panel}>
          <AppText variant="lead" accessibilityRole="header" style={styles.ink}>{shop.colour[language]}</AppText>
          <View style={styles.variantRow}>
            {step.options.map(option => {
              const selected = session.choices.colour === option.id;
              const highlighted = caption?.highlight?.field === 'colour' && caption.highlight.value === option.id;
              return (
                <Highlight key={option.id} style={styles.variantWrap} on={highlighted}>
                  <Press label={option.label[language]} selected={selected} style={[styles.variant, selected && styles.selected]}
                    onPress={() => dispatch({ type: 'choose', field: step.field, value: option.id })}>
                    <SareePhoto id={id} rose={option.id === 'rose'} style={styles.galleryThumbnail} />
                    <AppText variant="control" style={styles.ink}>{option.label[language]}</AppText>
                    {selected && <SymbolView name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
                      size={layout.icon} tintColor={colors.shopAction} aria-hidden />}
                  </Press>
                </Highlight>
              );
            })}
          </View>
        </Pointed>
      )}
      <View style={styles.panel}>
        {fact('delivery')}
        <View style={styles.rule} />
        {fact('returns')}
      </View>
      <View style={styles.panel}>
        <AppText variant="lead" accessibilityRole="header" style={styles.ink}>{shop.productDetails[language]}</AppText>
        {fact('fabric')}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  gallery: { gap: spacing.sm },
  heroPhoto: { width: '100%', aspectRatio: 1.28, borderRadius: radius.card, borderCurve: 'continuous' },
  galleryTabs: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  galleryTab: {
    minHeight: layout.touch, flexGrow: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm,
    padding: spacing.xs, borderWidth: 1, borderColor: colors.shopRule, borderRadius: radius.control, backgroundColor: colors.card,
  },
  galleryThumbnail: { width: spacing.xxl, height: spacing.xxl, borderRadius: radius.control },
  panel: { padding: spacing.md, gap: spacing.sm, backgroundColor: colors.card, borderRadius: radius.card },
  fact: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: layout.touch },
  factWords: { flex: 1, minWidth: 0 },
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: colors.shopRule },
  variantRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  variantWrap: { flexGrow: 1, flexBasis: '44%' },
  variant: {
    flex: 1, minHeight: layout.touch, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm,
    padding: spacing.sm, borderWidth: 1, borderColor: colors.shopRule, borderRadius: radius.control,
  },
  selected: { borderColor: colors.shopAction, backgroundColor: colors.shopAccent },
  ink: { color: colors.shopInk },
});
