import type { Href } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/app-text';
import { Pointed } from '@/components/highlight';
import { Press } from '@/components/press';
import { PressLink } from '@/components/press-link';
import { useLanguage, useStrings } from '@/i18n/language';
import { words } from '@/recipe/pay-home';
import { powerName, rechargeName } from '@/recipe/purchases';
import { firstLetter } from '@/screens/practice/shop-row';
import { colors, payTheme, layout, radius, spacing } from '@/theme';

export type PaySpot = 'scan' | 'mobile' | 'bank' | 'address' | 'balance' | 'history' | 'search' | 'people' | 'you' | 'recharge' | 'electricity';
/** What a tap does: open a lesson, or tell the practice screen. */
export type PayTap = (spot: PaySpot) => { href: Href } | { onPress: () => void };
export type PayPerson = { name: string; tap: ReturnType<PayTap> };

export const icons = {
  scan: { ios: 'qrcode.viewfinder', android: 'qr_code_scanner', web: 'qr_code_scanner' },
  mobile: { ios: 'iphone', android: 'smartphone', web: 'smartphone' },
  address: { ios: 'at', android: 'alternate_email', web: 'alternate_email' },
  bank: { ios: 'building.columns', android: 'account_balance', web: 'account_balance' },
  balance: { ios: 'building.columns', android: 'account_balance', web: 'account_balance' },
  history: { ios: 'clock.arrow.circlepath', android: 'history', web: 'history' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  people: { ios: 'person', android: 'person', web: 'person' },
  you: { ios: 'person.crop.circle', android: 'account_circle', web: 'account_circle' },
  recharge: { ios: 'iphone', android: 'phone_iphone', web: 'phone_iphone' },
  electricity: { ios: 'bolt.fill', android: 'bolt', web: 'bolt' },
} satisfies Record<PaySpot, SymbolViewProps['name']>;

function Spot({
  tap,
  label,
  style,
  children,
}: PropsWithChildren<{ tap: ReturnType<PayTap>; label: string; style: StyleProp<ViewStyle> }>) {
  return 'href' in tap ? (
    <PressLink haptic href={tap.href} label={label} style={style}>
      {children}
    </PressLink>
  ) : (
    <Press label={label} onPress={tap.onPress} style={style}>
      {children}
    </Press>
  );
}

export function PaySearch({ tap, label }: { tap: PayTap; label?: string }) {
  const t = useStrings();
  const searchLabel = label ?? t.paySearch;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginHorizontal: label ? spacing.lg : 0 }}>
    <Pointed at="search" corner={radius.full} style={{ flex: 1 }}>
      <Spot tap={tap('search')} label={searchLabel} style={styles.search}>
        <SymbolView name={icons.search} size={layout.icon} tintColor={payTheme.link} />
        <AppText style={styles.searchWords}>
          {searchLabel}
        </AppText>
      </Spot>
    </Pointed>
    {label && <View aria-hidden style={{ width: 34, height: 34, backgroundColor: payTheme.faces[3], borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' }}>
      <AppText style={styles.letter}>S</AppText>
    </View>}
    </View>
  );
}

/** Laid out like the home page of a real payment app, with no brand's name, logo or pictures. */
export function PayHomeView({
  tap,
  labels,
  people,
  peopleTitle,
  history = true,
  services,
}: {
  tap: PayTap;
  labels: Record<'scan' | 'mobile' | 'bank' | 'address' | 'balance' | 'history', string>;
  people: PayPerson[];
  peopleTitle?: string;
  history?: boolean;
  services?: ReactNode;
}) {
  const t = useStrings();
  const language = useLanguage() ?? 'hi';
  const { width, fontScale } = useWindowDimensions();
  const large = fontScale > 1.3 || width < 350;
  const shortcuts = history ? ['scan', 'mobile', 'bank', 'address'] as const : ['scan', 'mobile', 'bank', 'recharge'] as const;
  const names = { ...labels, history: history ? labels.history : words('मीना के लेनदेन', 'मीनाचे व्यवहार', 'Meena’s payments')[language], recharge: rechargeName[language] };
  return (
    <>
      <Pointed at="tiles" corner={radius.tile} style={styles.tiles}>
        {shortcuts.map((id) => (
          <Pointed key={id} at={id === 'recharge' ? 'services' : id} room={5} corner={radius.tile} style={[styles.box, large && styles.boxLarge]}>
            <Spot tap={tap(id)} label={names[id]} style={styles.tile}>
              <View style={styles.square}>
                <SymbolView name={icons[id]} size={30} tintColor={payTheme.link} />
              </View>
              <AppText variant="small" style={styles.tileLabel}>
                {names[id]}
              </AppText>
            </Spot>
          </Pointed>
        ))}
      </Pointed>
      <Pointed at="pills" corner={radius.sheet} style={styles.pills}>
        {(['balance', 'history'] as const).map((id) => (
          <Pointed key={id} at={id} room={5} corner={radius.full} style={[styles.pillBox, large && { flexBasis: '100%' }]}>
            <Spot tap={tap(id)} label={names[id]} style={styles.pill}>
              <View style={styles.pillIcon}>
                <SymbolView name={icons[id]} size={22} tintColor={id === 'history' ? payTheme.success : payTheme.link} />
              </View>
              <AppText variant="small" style={styles.pillLabel}>
                {names[id]}
              </AppText>
            </Spot>
          </Pointed>
        ))}
      </Pointed>
      <Pointed at="people" style={styles.people}>
        <AppText variant="lead" style={styles.hereLabel} accessibilityRole="header">
          {peopleTitle ?? t.sendMoney}
        </AppText>
        <View style={styles.tiles}>
          {people.map(({ name, tap: open }, index) => (
            <Spot key={name} tap={open} label={name} style={[styles.tile, styles.box, large && styles.boxLarge]}>
              <View style={[styles.face, { backgroundColor: payTheme.faces[index % payTheme.faces.length] }]}>
                <AppText variant="title" maxFontSizeMultiplier={1.2} style={styles.letter}>
                  {firstLetter(name)}
                </AppText>
              </View>
              <AppText variant="small" style={styles.tileLabel}>
                {name}
              </AppText>
            </Spot>
          ))}
        </View>
      </Pointed>
      {services}
    </>
  );
}

export function PayServices({ tap }: { tap: PayTap }) {
  const language = useLanguage() ?? 'hi';
  return (
    <Pointed at="services" corner={radius.card} style={[styles.people, styles.peopleCard]}>
      <AppText variant="lead" style={styles.hereLabel} accessibilityRole="header">{words('अन्य सेवाएँ', 'इतर सेवा', 'More services')[language]}</AppText>
      <View style={styles.pills}>
        {([
          ['address', words('यूपीआई आईडी', 'यूपीआय आयडी', 'UPI ID')],
          ['electricity', powerName],
        ] as const).map(([id, label]) => (
          <View key={id} style={styles.pillBox}>
            <Spot tap={tap(id)} label={label[language]} style={styles.service}>
              <View style={styles.pillIcon}>
                <SymbolView name={icons[id]} size={22} tintColor={payTheme.link} />
              </View>
              <AppText variant="small" style={styles.pillLabel}>{label[language]}</AppText>
            </Spot>
          </View>
        ))}
      </View>
    </Pointed>
  );
}

/** The bar at the bottom. Home is where the learner already is, so it is not a button. */
export function PayTabs({ tap, scan }: { tap: PayTap; scan: string }) {
  const t = useStrings();
  return (
    <View style={styles.tabs}>
      <View style={styles.tab}>
        <View style={styles.here}>
          <SymbolView name={{ ios: 'house.fill', android: 'home', web: 'home' }} size={24} tintColor={payTheme.link} />
        </View>
        <AppText variant="small" maxFontSizeMultiplier={1.3} style={styles.hereLabel}>
          {t.payHomeTab}
        </AppText>
      </View>
      <Spot tap={tap('scan')} label={scan} style={styles.scan}>
        <SymbolView name={icons.scan} size={26} tintColor={payTheme.link} />
        <AppText variant="control" maxFontSizeMultiplier={1.3} style={[styles.scanLabel, { flexShrink: 1 }]}>
          {scan}
        </AppText>
      </Spot>
      <Pointed at="you" room={4} style={styles.youBox}>
        <Spot tap={tap('you')} label={t.payYouTab} style={styles.you}>
          <View style={styles.tabIcon}>
            <SymbolView name={icons.you} size={24} tintColor={payTheme.muted} />
          </View>
          <AppText variant="small" style={styles.hereLabel} maxFontSizeMultiplier={1.3}>
            {t.payYouTab}
          </AppText>
        </Spot>
      </Pointed>
    </View>
  );
}

const styles = StyleSheet.create({
  search: {
    minHeight: layout.touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: payTheme.bar,
    boxShadow: '0 3px 6px rgba(20, 37, 70, 0.18)',
  },
  searchWords: { flex: 1, color: payTheme.muted },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  box: { flexGrow: 1, flexBasis: '20%' },
  boxLarge: { flexBasis: '40%' },
  tile: { alignItems: 'center', gap: spacing.xs, borderRadius: radius.tile },
  square: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.tile,
    borderCurve: 'continuous',
    backgroundColor: payTheme.tile,
  },
  tileLabel: { textAlign: 'center', color: payTheme.text, lineHeight: 21 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pillBox: { flexGrow: 1, flexBasis: '45%' },
  pill: {
    minHeight: layout.touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: payTheme.line,
    borderRadius: radius.full,
    backgroundColor: payTheme.page,
  },
  pillIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: payTheme.bar,
  },
  pillLabel: { flex: 1, color: payTheme.text },
  service: {
    minHeight: layout.touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    borderRadius: radius.control,
  },
  people: { gap: spacing.sm },
  peopleCard: { padding: spacing.md, borderRadius: radius.card, backgroundColor: payTheme.bar },
  face: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  letter: { color: colors.onAction },
  tabs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: payTheme.bar,
  },
  tab: {
    flexGrow: 1,
    flexBasis: 0,
    minHeight: layout.touch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.tile,
  },
  youBox: { flexGrow: 1, flexBasis: 0 },
  you: { minHeight: layout.touch, alignItems: 'center', justifyContent: 'center', borderRadius: radius.tile },
  tabIcon: { height: 28, justifyContent: 'center' },
  here: {
    height: 28,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: payTheme.selected,
  },
  hereLabel: { color: payTheme.text },
  scan: {
    minHeight: layout.touch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.tile,
    borderCurve: 'continuous',
    backgroundColor: payTheme.tile,
  },
  scanLabel: { color: payTheme.link },
});
