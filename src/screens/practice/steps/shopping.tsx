import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Highlight, Pointed } from '@/components/highlight';
import { Press } from '@/components/press';
import { useStrings } from '@/i18n/language';
import type { Attempt } from '@/recipe/attempt';
import { fill, formatInr, purchaseDetails } from '@/recipe/describe';
import { currentProduct, products, shop } from '@/recipe/shopping';
import type { ChooseStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { ShoppingCatalog } from '@/screens/practice/steps/shopping-catalog';
import { SareePhoto, ShopHeader } from '@/screens/practice/steps/shopping-presentation';
import { ShoppingProduct } from '@/screens/practice/steps/shopping-product';
import { StepScreen } from '@/screens/practice/step-screen';
import { totalInr, type Session } from '@/session/session';
import { colors, layout, radius, spacing } from '@/theme';

export function ShoppingChooseScreen({ step }: { step: ChooseStep }) {
  if (step.id === 'product') return <ShoppingCatalog />;
  if (step.id === 'colour') return <ProductScreen step={step} />;
  return <ShoppingCheckout step={step} />;
}

function ProductScreen({ step }: { step: ChooseStep }) {
  const { session, language } = usePractice();
  const { back, goOn } = usePracticeNav();
  const id = currentProduct(session.choices.product);
  const item = products[id];
  const comparison = id === 'silk';
  const disabled = !comparison && session.choices.colour === undefined;
  return (
    <StepScreen id={step.id} title={item.name[language]} header={<ShopHeader title={shop.name[language]} />}
      footer={
        <ShopAction
          amount={item.price}
          summary={shop.price[language]}
          label={(comparison ? shop.back : shop.add)[language]}
          disabled={disabled}
          onPress={comparison ? back : () => goOn(step.id)}
        />
      }>
      <ShoppingProduct id={id} step={step} />
    </StepScreen>
  );
}

const checkoutSteps = ['quantity', 'delivery', 'method'] as const;

function CheckoutProgress({ stepId }: { stepId: string }) {
  const { language } = usePractice();
  const { returnTo } = usePracticeNav();
  const currentIndex = checkoutSteps.findIndex(id => id === stepId);
  const labels = [shop.cart, shop.deliveryStep, shop.paymentStep];
  return (
    <View style={styles.progress}>
      {checkoutSteps.map((id, index) => {
        const current = index === currentIndex;
        const complete = index < currentIndex;
        const label = labels[index][language];
        const text = <AppText variant="small" maxFontSizeMultiplier={layout.pinnedTextScale}
          style={[styles.progressLabel, current && styles.currentLabel]}>{label}</AppText>;
        return (
          <View key={id} aria-current={current ? 'step' : undefined}
            style={[styles.progressStep, complete && styles.completeStep, current && styles.currentStep]}>
            {complete ? (
              <Press label={label} onPress={() => returnTo(id)} style={styles.progressEdit}>
                {text}
              </Press>
            ) : text}
          </View>
        );
      })}
    </View>
  );
}

function ShoppingCheckout({ step }: { step: ChooseStep }) {
  const { session, attempt, language } = usePractice();
  const { goOn, returnTo } = usePracticeNav();
  const largeText = useWindowDimensions().fontScale >= 1.5;
  const cart = step.id === 'quantity';
  const address = step.id === 'delivery';
  const reviewing = step.id === 'method';
  const empty = cart && !session.shoppingBag;
  const selected = session.choices[step.field];
  const label = reviewing ? selected === 'upi' ? shop.pay : shop.place : step.next;
  return (
    <StepScreen id={step.id} title={step.title[language]}
      header={<ShopHeader title={step.title[language]} showCart={false}>
        {!empty && !largeText && <CheckoutProgress stepId={step.id} />}
      </ShopHeader>}
      footer={empty ? (
        <Button label={shop.browse[language]} onPress={() => returnTo('product')} />
      ) : (
        <ShopAction amount={totalInr(session, attempt)} summary={shop.total[language]}
          label={label?.[language] ?? ''} disabled={selected === undefined} onPress={() => goOn(step.id)} />
      )}>
      {empty ? (
        <View style={styles.empty}>
          <SymbolView name={{ ios: 'bag', android: 'shopping_bag', web: 'shopping_bag' }}
            size={layout.mic} tintColor={colors.shopAction} aria-hidden />
          <AppText variant="title" accessibilityRole="header" style={styles.ink}>{shop.emptyCart[language]}</AppText>
        </View>
      ) : cart ? (
        <>
          <ShopOrderSummary cart />
          <View style={styles.card}><OrderTotal /></View>
          <Press label={shop.browse[language]} style={styles.keepBrowsing} onPress={() => returnTo('product')}>
            <AppText variant="control" style={styles.editText}>{shop.browse[language]}</AppText>
          </Press>
        </>
      ) : (
        <>
          {reviewing && <ShopOrderSummary reviewing />}
          <Pointed at="choices" style={styles.section}>
            <AppText variant="lead" accessibilityRole="header" style={styles.ink}>
              {(address ? shop.savedAddresses : shop.method)[language]}
            </AppText>
            <CheckoutOptions step={step} />
          </Pointed>
          {address && largeText && <View style={styles.card}><OrderTotal /></View>}
        </>
      )}
    </StepScreen>
  );
}

function ShopAction({ amount, summary, label, disabled, onPress }: {
  amount: number; summary: string; label: string; disabled: boolean; onPress: () => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const showPrice = fontScale < 1.5;
  return (
    <Pointed at="done" style={showPrice && [styles.checkoutBar, width < 350 && styles.checkoutBarStacked]}>
      {showPrice && (
        <View style={styles.checkoutPrice}>
          <AppText variant="small" maxFontSizeMultiplier={layout.pinnedTextScale}>{summary}</AppText>
          <AppText variant="lead" maxFontSizeMultiplier={layout.pinnedTextScale} style={styles.price}>{formatInr(amount)}</AppText>
        </View>
      )}
      <View style={styles.checkoutAction}>
        <Button label={label} secondary={disabled} disabled={disabled} onPress={onPress} />
      </View>
    </Pointed>
  );
}

function CheckoutOptions({ step }: { step: ChooseStep }) {
  const { session, attempt, caption, language, dispatch } = usePractice();
  const amount = formatInr(totalInr(session, attempt));
  const payment = step.id === 'method';
  return step.options.map(option => {
    const selected = option.id === session.choices[step.field];
    const detail = payment ? fill(option.id === 'cod' ? shop.cashDue : shop.upiDue, language, { total: amount })
      : option.detail?.[language];
    const point = payment ? option.id === 'cod' ? 'cash' : 'online' : '';
    const icon: SymbolViewProps['name'] = payment ? option.id === 'cod'
      ? { ios: 'banknote', android: 'payments', web: 'payments' }
      : { ios: 'iphone', android: 'smartphone', web: 'smartphone' }
      : option.id === 'home' ? { ios: 'house', android: 'home', web: 'home' }
      : { ios: 'building.2', android: 'business', web: 'business' };
    return (
      <Pointed key={option.id} at={point} room={4}>
        <Highlight on={caption?.highlight?.field === step.field && caption.highlight.value === option.id}>
          <Press
            label={[option.label[language], detail].filter(Boolean).join(', ')}
            selected={selected}
            style={[styles.card, styles.option, selected && styles.selected]}
            onPress={() => dispatch({ type: 'choose', field: step.field, value: option.id })}>
            <View style={styles.optionIcon}>
              <SymbolView name={icon} size={layout.icon} tintColor={colors.shopAction} aria-hidden />
            </View>
            <View style={styles.words}>
              <AppText variant="control" style={styles.ink}>{option.label[language]}</AppText>
              {detail && <AppText variant="small">{detail}</AppText>}
            </View>
            <View aria-hidden style={[styles.radio, selected && styles.radioSelected]} />
          </Press>
        </Highlight>
      </Pointed>
    );
  });
}

function CartQuantity() {
  const { session, caption, dispatch, language } = usePractice();
  const quantity = session.shoppingBag?.quantity ?? '1';
  return (
    <Pointed at="choices" style={styles.quantityRow}>
      <View style={styles.stepper}>
        <Highlight on={quantity === '2' && caption?.highlight?.field === 'quantity' && caption.highlight.value === '1'}>
          <Press label={shop.decrease[language]} disabled={quantity === '1'} style={styles.quantityButton}
            onPress={() => dispatch({ type: 'choose', field: 'quantity', value: '1' })}>
            <SymbolView name={{ ios: 'minus', android: 'remove', web: 'remove' }} size={layout.icon}
              tintColor={quantity === '1' ? colors.line : colors.shopAction} aria-hidden />
          </Press>
        </Highlight>
        <AppText variant="control" accessibilityLiveRegion="polite" accessibilityLabel={`${shop.selectedQuantity[language]} ${quantity}`}
          style={styles.quantity}>{quantity}</AppText>
        <Press label={shop.increase[language]} disabled={quantity === '2'} style={styles.quantityButton}
          onPress={() => dispatch({ type: 'choose', field: 'quantity', value: '2' })}>
          <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={layout.icon}
            tintColor={quantity === '2' ? colors.line : colors.shopAction} aria-hidden />
        </Press>
      </View>
      <Press label={shop.remove[language]} style={styles.edit} onPress={() => dispatch({ type: 'removeShoppingItem' })}>
        <AppText variant="control" style={styles.editText}>{shop.remove[language]}</AppText>
      </Press>
    </Pointed>
  );
}

export function ShopOrderSummary({ reviewing, cart, order }: {
  reviewing?: boolean; cart?: boolean; order?: { attempt: Attempt; session: Session };
}) {
  const current = usePractice();
  const { session, attempt } = order ?? current;
  const { language, caption } = current;
  const { returnTo } = usePracticeNav();
  const largeText = useWindowDimensions().fontScale >= 1.5;
  const t = useStrings();
  const summary = purchaseDetails(attempt, session.choices, language);
  const productId = currentProduct(session.choices.product);
  const item = products[productId];
  const amount = formatInr(totalInr(session, attempt));
  const colour = summary.find(row => row.id === 'colour');
  return (
    <Pointed at="details" style={[styles.card, styles.section]}>
      <View style={[styles.product, largeText && styles.stacked]}>
        <SareePhoto id={productId} style={styles.thumbnail} rose={session.choices.colour === 'rose'} />
        <View style={!largeText && styles.words}>
          <AppText variant="lead" style={styles.ink}>{item.name[language]}</AppText>
          {cart && colour && <AppText variant="small">{shop.selectedColour[language]} · {colour.value}</AppText>}
          <AppText variant="control" style={styles.price}>{formatInr(item.price)}</AppText>
        </View>
        {reviewing && (
          <Press label={`${item.name[language]}, ${t.change}`}
            style={[styles.edit, largeText && styles.stackedEdit]} onPress={() => returnTo('product')}>
            <AppText variant="control" style={styles.editText}>{t.change}</AppText>
          </Press>
        )}
      </View>
      {cart ? <CartQuantity /> : (
        <>
          {summary.filter(({ id }) => id !== 'product' && id !== 'method').map(({ id, label, value, detail }) => {
            const displayLabel = id === 'colour' ? shop.selectedColour[language]
              : id === 'quantity' ? shop.selectedQuantity[language] : label;
            return (
              <Highlight key={id} on={!!reviewing && caption?.highlight?.field === id}>
                <View style={[styles.summaryRow, largeText && styles.stacked]}>
                  <View style={!largeText && styles.words}>
                    <AppText variant="small">{displayLabel}</AppText>
                    <AppText variant="control" style={styles.ink}>{value}</AppText>
                    {detail && <AppText variant="small">{detail}</AppText>}
                  </View>
                  {reviewing && (
                    <Press label={`${displayLabel}, ${t.change}`}
                      style={[styles.edit, largeText && styles.stackedEdit]} onPress={() => returnTo(id)}>
                      <AppText variant="control" style={styles.editText}>{t.change}</AppText>
                    </Press>
                  )}
                </View>
              </Highlight>
            );
          })}
          <OrderTotal order={order} />
        </>
      )}
      {order && session.choices.method && (
        <AppText variant="control" style={styles.ink}>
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
  const largeText = useWindowDimensions().fontScale >= 1.5;
  const amount = formatInr(totalInr(session, attempt));
  return (
    <Pointed at="price" room={4} style={styles.section}>
      <View style={[styles.priceLine, largeText && styles.stacked]}>
        <AppText style={!largeText && styles.words}>{shop.itemsTotal[language]}</AppText>
        <AppText variant="control" style={styles.price}>{amount}</AppText>
      </View>
      <View style={[styles.priceLine, largeText && styles.stacked]}>
        <AppText style={!largeText && styles.words}>{shop.deliveryFee[language]}</AppText>
        <AppText variant="control" style={styles.free}>{shop.free[language]}</AppText>
      </View>
      <View style={[styles.priceLine, styles.summaryRow, largeText && styles.stacked]}>
        <AppText variant="control" style={!largeText && styles.words}>{shop.total[language]}</AppText>
        <AppText variant="title" style={styles.price}>{amount}</AppText>
      </View>
    </Pointed>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  ink: { color: colors.shopInk },
  progress: { flexDirection: 'row', gap: spacing.xs },
  progressStep: {
    flex: 1, minHeight: layout.touch, justifyContent: 'center',
    borderBottomWidth: 2, borderBottomColor: colors.shopRule,
  },
  progressEdit: { flex: 1, minHeight: layout.touch, justifyContent: 'center' },
  completeStep: { borderBottomColor: colors.shopAccent },
  currentStep: { borderBottomColor: colors.shopAction, backgroundColor: colors.shopPaper },
  progressLabel: { textAlign: 'center', paddingHorizontal: spacing.xs },
  currentLabel: { color: colors.shopAction },
  empty: { alignItems: 'center', justifyContent: 'center', gap: spacing.md, paddingVertical: spacing.xxl },
  card: { padding: spacing.md, borderRadius: radius.card, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.shopRule },
  selected: { backgroundColor: colors.shopAccent, borderColor: colors.shopAction },
  option: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.md, minHeight: layout.touch },
  optionIcon: { width: layout.touch, height: layout.touch, borderRadius: radius.control, backgroundColor: colors.shopPaper, alignItems: 'center', justifyContent: 'center' },
  radio: { width: spacing.xl, height: spacing.xl, borderWidth: 1, borderColor: colors.line, borderRadius: radius.full },
  radioSelected: { borderWidth: 6, borderColor: colors.shopAction },
  product: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  thumbnail: { width: layout.shopThumbnail, height: layout.shopThumbnail, borderRadius: radius.control },
  words: { flexGrow: 1, flexShrink: 1, flexBasis: 100 },
  stacked: { flexDirection: 'column', alignItems: 'stretch', flexWrap: 'nowrap', gap: spacing.xs },
  price: { color: colors.shopInk, fontVariant: ['tabular-nums'] },
  free: { color: colors.shopAction },
  priceLine: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', alignItems: 'baseline', gap: spacing.sm },
  summaryRow: {
    flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md, paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.shopRule,
  },
  quantityRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  stepper: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', borderWidth: 1, borderColor: colors.shopRule, borderRadius: radius.control },
  quantityButton: { minHeight: layout.touch, minWidth: layout.touch, alignItems: 'center', justifyContent: 'center' },
  quantity: { minWidth: spacing.xl, textAlign: 'center', color: colors.shopInk, fontVariant: ['tabular-nums'] },
  edit: { minHeight: layout.touch, justifyContent: 'center', paddingHorizontal: spacing.sm },
  stackedEdit: { alignSelf: 'flex-start', paddingHorizontal: 0 },
  keepBrowsing: { minHeight: layout.touch, alignItems: 'center', justifyContent: 'center' },
  editText: { color: colors.shopAction, textDecorationLine: 'underline' },
  checkoutBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  checkoutBarStacked: { flexDirection: 'column', alignItems: 'stretch', gap: spacing.xs },
  checkoutPrice: { flexShrink: 1 },
  checkoutAction: { flexGrow: 1, flexShrink: 1 },
});
