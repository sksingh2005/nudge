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

export function SareePhoto({ id, rose = false, detail = false, fit = false, style }: {
  id: ProductId;
  rose?: boolean;
  detail?: boolean;
  fit?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.photo, style]}>
      <Image
        accessible={false}
        source={photos[id === 'silk' ? 'silk' : rose ? 'rose' : 'blue']}
        contentFit={fit && !detail ? 'contain' : 'cover'}
        style={[styles.image, detail && styles.closeUp]}
      />
    </View>
  );
}

export function ShopHeader({ title, showCart = true, children }: PropsWithChildren<{ title: string; showCart?: boolean }>) {
  const { language, session } = usePractice();
  const { back, open } = usePracticeNav();
  const t = useStrings();
  const count = session.shoppingBag?.quantity ?? '0';
  const cartLabel = count === '1' ? shop.cartOne[language] : fill(shop.cartCount, language, { count });
  return (
    <View style={styles.masthead}>
      <View style={styles.headerRow}>
        <Press label={t.back} onPress={back} style={styles.iconButton}>
          <SymbolView name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} size={layout.icon} tintColor={colors.onAction} />
        </Press>
        <AppText variant="lead" accessibilityRole="header" maxFontSizeMultiplier={layout.pinnedTextScale} style={styles.headerName}>
          {title}
        </AppText>
        {showCart && (
          <Press label={cartLabel} style={styles.iconButton}
            onPress={() => open('quantity')}>
            <AppText variant="control" maxFontSizeMultiplier={layout.pinnedTextScale} style={styles.cart}>
              {shop.cart[language]} ({count})
            </AppText>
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
  masthead: { backgroundColor: colors.paper },
  headerRow: { paddingHorizontal: spacing.sm, backgroundColor: colors.shopAction, minHeight: layout.touch, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  headerName: { flex: 1, color: colors.onAction },
  cart: { color: colors.onAction, paddingHorizontal: spacing.xs },
  iconButton: { minHeight: layout.touch, minWidth: layout.touch, alignItems: 'center', justifyContent: 'center', borderRadius: radius.control },
  photo: { overflow: 'hidden', backgroundColor: colors.shopCream },
  image: StyleSheet.absoluteFill,
  closeUp: { transform: [{ scale: 2 }] },
  prices: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: spacing.sm },
  amount: { color: colors.shopAction, fontVariant: ['tabular-nums'] },
  previous: { color: colors.muted, textDecorationLine: 'line-through' },
  rating: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: spacing.xs,
  },
  ratingText: { flexShrink: 1, color: colors.shopInk },
});
