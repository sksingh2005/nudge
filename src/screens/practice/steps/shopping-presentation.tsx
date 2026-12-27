import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { useStrings } from '@/i18n/language';
import { fill, formatInr } from '@/recipe/describe';
import { shop, type ProductId } from '@/recipe/shopping';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { colors, layout, radius, spacing } from '@/theme';

const photos = {
  blue: require('@/assets/images/shopping/cotton-blue.jpg'),
  rose: require('@/assets/images/shopping/cotton-rose.jpg'),
  silk: require('@/assets/images/shopping/silk.jpg'),
};

export function SareePhoto({ id, rose = false, detail = false, style }: {
  id: ProductId;
  rose?: boolean;
  detail?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.photo, style]}>
      <Image
        accessible={false}
        source={photos[id === 'silk' ? 'silk' : rose ? 'rose' : 'blue']}
        contentFit="cover"
        style={[styles.image, detail && styles.closeUp]}
      />
    </View>
  );
}

export function ShopHeader({ title, showCart = true, children }: PropsWithChildren<{ title: string; showCart?: boolean }>) {
  const { language, session, dispatch } = usePractice();
  const { back, open } = usePracticeNav();
  const t = useStrings();
  const count = session.shoppingBag?.quantity ?? '0';
  const cartLabel = count === '1' ? shop.cartOne[language] : fill(shop.cartCount, language, { count });
  return (
    <View style={styles.masthead}>
      <View style={styles.headerRow}>
        <Press label={t.back} onPress={back} style={styles.iconButton}>
          <SymbolView name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} size={layout.icon} tintColor={colors.shopInk} />
        </Press>
        <AppText variant="lead" accessibilityRole="header" maxFontSizeMultiplier={layout.pinnedTextScale} style={styles.headerName}>
          {title}
        </AppText>
        {showCart && (
          <Press label={cartLabel} style={styles.iconButton}
            onPress={() => { dispatch({ type: 'openShoppingBag' }); open('quantity'); }}>
            <SymbolView name={{ ios: 'bag', android: 'shopping_bag', web: 'shopping_bag' }} size={layout.icon} tintColor={colors.shopInk} />
            {count !== '0' && <AppText variant="small" style={styles.bagCount} aria-hidden>{count}</AppText>}
          </Press>
        )}
      </View>
      {children}
    </View>
  );
}

export function Price({ price, previous, previousLabel }: { price: number; previous: number; previousLabel?: string }) {
  return (
    <View style={styles.prices}>
      <AppText variant="title" style={styles.amount}>{formatInr(price)}</AppText>
      <AppText variant="small" accessibilityLabel={previousLabel ? `${previousLabel} ${formatInr(previous)}` : undefined}
        style={[styles.amount, styles.previous]}>
        {formatInr(previous)}
      </AppText>
    </View>
  );
}

export function Rating({ text }: { text: string }) {
  return (
    <View style={styles.rating}>
      <SymbolView name={{ ios: 'star.fill', android: 'star', web: 'star' }} size={spacing.lg} tintColor={colors.shopRating} aria-hidden />
      <AppText variant="small" style={styles.ratingText}>{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  masthead: { paddingHorizontal: spacing.md, paddingBottom: spacing.xs, borderBottomWidth: 1, borderColor: colors.shopRule },
  headerRow: { minHeight: layout.touch, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  headerName: { flex: 1, color: colors.shopInk },
  iconButton: { minHeight: layout.touch, minWidth: layout.touch, alignItems: 'center', justifyContent: 'center', borderRadius: radius.control },
  bagCount: {
    position: 'absolute', top: spacing.xs, right: spacing.xs, minWidth: spacing.xl,
    borderRadius: radius.full, textAlign: 'center', backgroundColor: colors.shopAction, color: colors.onAction,
  },
  photo: { overflow: 'hidden', backgroundColor: colors.shopCream },
  image: StyleSheet.absoluteFill,
  closeUp: { transform: [{ scale: 2 }] },
  prices: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: spacing.sm },
  amount: { color: colors.shopInk, fontVariant: ['tabular-nums'] },
  previous: { color: colors.muted, textDecorationLine: 'line-through' },
  rating: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: spacing.xs,
    paddingHorizontal: spacing.sm, backgroundColor: colors.shopPaper, borderRadius: radius.control,
  },
  ratingText: { flexShrink: 1, color: colors.shopInk },
});
