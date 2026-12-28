import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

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
  const { height, fontScale } = useWindowDimensions();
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
      <AppText>{value}</AppText>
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
      <Press
        label={`${item.name[language]}, ${shop[closeUp ? 'fullPhoto' : 'fabricPhoto'][language]}`}
        style={styles.gallery}
        onPress={() => { activity(); setCloseUp(!closeUp); }}>
        <SareePhoto id={id} rose={rose} fit detail={closeUp} style={{ height: Math.min(240, height * 0.26) }} />
        <View style={styles.zoomLabel}>
          <AppText variant="control" style={styles.zoomText}>{shop[closeUp ? 'fullPhoto' : 'fabricPhoto'][language]}</AppText>
        </View>
      </Press>
      <View style={styles.panel}>
        <AppText variant="title" accessibilityRole="header" style={styles.ink}>{item.name[language]}</AppText>
        {fact('rating')}
        {fact('price')}
        {fact('fabric')}
      </View>
      {id === 'cotton' && (
        <Pointed at="choices" style={styles.panel}>
          <AppText variant="lead" accessibilityRole="header" style={styles.ink}>{shop.colour[language]}</AppText>
          <View style={styles.variantRow}>
            {step.options.map(option => {
              const selected = session.choices.colour === option.id;
              const highlighted = caption?.highlight?.field === 'colour' && caption.highlight.value === option.id;
              return (
                <Highlight key={option.id} style={fontScale >= 1.5 ? styles.full : styles.variantWrap} on={highlighted}>
                  <Press testID={`shop-${option.id}`} label={option.label[language]} selected={selected} style={[styles.variant, selected && styles.selected]}
                    onPress={() => dispatch({ type: 'choose', field: step.field, value: option.id })}>
                    <View style={[styles.swatch, { backgroundColor: option.id === 'rose' ? colors.shopRose : colors.shopBlue }]} />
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
        {fact('returns')}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  gallery: { borderRadius: radius.card, backgroundColor: colors.shopCream },
  zoomLabel: {
    position: 'absolute', bottom: spacing.sm, right: spacing.sm, left: spacing.sm,
    alignItems: 'flex-end',
  },
  zoomText: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, color: colors.shopAction, backgroundColor: colors.paper, borderRadius: radius.control },
  panel: { gap: spacing.xs },
  fact: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: layout.touch,
    borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.shopRule, paddingVertical: spacing.xs,
  },
  factWords: { flex: 1, minWidth: 0 },
  full: { width: '100%' },
  swatch: { height: spacing.xl, width: spacing.xl, borderRadius: radius.full },
  variantRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  variantWrap: { flexGrow: 1, flexBasis: '44%' },
  variant: {
    flex: 1, minHeight: layout.touch, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm,
    padding: spacing.sm, borderWidth: 1, borderColor: colors.shopRule, borderRadius: radius.control,
  },
  selected: { borderColor: colors.shopAction, backgroundColor: colors.shopAccent },
  ink: { color: colors.shopInk },
});
