import type { Href } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { Pointed } from '@/components/highlight';
import { Press } from '@/components/press';
import { PressLink } from '@/components/press-link';
import { useLanguage, useStrings } from '@/i18n/language';
import { bills, powerName, rechargeName } from '@/recipe/purchases';
import { firstLetter } from '@/screens/practice/shop-row';
import { colors, layout, radius, spacing } from '@/theme';

export type PaySpot = 'scan' | 'mobile' | 'bank' | 'address' | 'balance' | 'history' | 'search' | 'people' | 'you' | 'recharge' | 'electricity';
/** What a tap does: open a lesson, or tell the practice screen. */
export type PayTap = (spot: PaySpot) => { href: Href } | { onPress: () => void };
export type PayPerson = { name: string; tap: ReturnType<PayTap> };

const icons = {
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
    <Pointed at="search" corner={radius.full}>
      <Spot tap={tap('search')} label={searchLabel} style={styles.search}>
        <SymbolView name={icons.search} size={layout.icon} tintColor={colors.pay} />
        <AppText style={styles.searchWords}>
          {searchLabel}
        </AppText>
      </Spot>
    </Pointed>
  );
}

/** Laid out like the home page of a real payment app, with no brand's name, logo or pictures. */
export function PayHomeView({
  tap,
  labels,
  people,
  peopleTitle,
  banner,
  history = true,
  services,
}: {
  tap: PayTap;
  labels: Record<'scan' | 'mobile' | 'bank' | 'address' | 'balance' | 'history', string>;
  people: PayPerson[];
  peopleTitle?: string;
  banner?: { title: string; detail: string };
  history?: boolean;
  services?: ReactNode;
}) {
  const t = useStrings();
  const large = useWindowDimensions().fontScale > 1.3;
  return (
    <>
      {banner && (
        <View style={styles.banner}>
          <View style={styles.bannerWords}>
            <AppText variant="lead">{banner.title}</AppText>
            <AppText variant="small" style={styles.bannerDetail}>
              {banner.detail}
            </AppText>
          </View>
          {!large && <Scene />}
        </View>
      )}
      <Pointed at="tiles" corner={radius.tile} style={styles.tiles}>
        {(['scan', 'mobile', 'bank', 'address'] as const).map((id) => (
          <Pointed key={id} at={id} room={5} corner={radius.tile} style={[styles.box, large && styles.boxLarge]}>
            <Spot tap={tap(id)} label={labels[id]} style={styles.tile}>
              <View style={styles.square}>
                <SymbolView name={icons[id]} size={30} tintColor={colors.onAction} />
              </View>
              <AppText variant="small" style={styles.tileLabel}>
                {labels[id]}
              </AppText>
            </Spot>
          </Pointed>
        ))}
      </Pointed>
      <Pointed at="pills" corner={radius.sheet} style={styles.pills}>
        {(history ? (['balance', 'history'] as const) : (['balance'] as const)).map((id) => (
          <Pointed key={id} at={id} room={5} corner={radius.full} style={styles.pillBox}>
            <Spot tap={tap(id)} label={labels[id]} style={styles.pill}>
              <View style={styles.pillIcon}>
                <SymbolView name={icons[id]} size={22} tintColor={id === 'history' ? colors.action : colors.pay} />
              </View>
              <AppText variant="small" style={styles.pillLabel}>
                {labels[id]}
              </AppText>
              {!history && <SymbolView
                name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                size={layout.icon}
                tintColor={colors.pay}
              />}
            </Spot>
          </Pointed>
        ))}
      </Pointed>
      {services}
      <Pointed at="people" style={[styles.people, peopleTitle && styles.peopleCard]}>
        <AppText variant="lead" accessibilityRole="header">
          {peopleTitle ?? t.sendMoney}
        </AppText>
        <View style={styles.tiles}>
          {people.map(({ name, tap: open }, index) => (
            <Spot key={name} tap={open} label={name} style={[styles.tile, styles.box, large && styles.boxLarge]}>
              <View style={[styles.face, { backgroundColor: colors.faces[index % colors.faces.length] }]}>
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
    </>
  );
}

export function PayServices({ tap }: { tap: PayTap }) {
  const language = useLanguage() ?? 'hi';
  return (
    <Pointed at="services" corner={radius.card} style={[styles.people, styles.peopleCard]}>
      <AppText variant="lead" accessibilityRole="header">{bills[language]}</AppText>
      <View style={styles.pills}>
        {([
          ['recharge', rechargeName],
          ['electricity', powerName],
        ] as const).map(([id, label]) => (
          <View key={id} style={styles.pillBox}>
            <Spot tap={tap(id)} label={label[language]} style={styles.service}>
              <View style={styles.pillIcon}>
                <SymbolView name={icons[id]} size={22} tintColor={colors.pay} />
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
          <SymbolView name={{ ios: 'house.fill', android: 'home', web: 'home' }} size={24} tintColor={colors.pay} />
        </View>
        <AppText variant="small" maxFontSizeMultiplier={1.3} style={styles.hereLabel}>
          {t.payHomeTab}
        </AppText>
      </View>
      <Spot tap={tap('scan')} label={scan} style={styles.scan}>
        <SymbolView name={icons.scan} size={26} tintColor={colors.onAction} />
        <AppText variant="control" maxFontSizeMultiplier={1.3} style={styles.scanLabel}>
          {scan}
        </AppText>
      </Spot>
      <Pointed at="you" room={4} style={styles.youBox}>
        <Spot tap={tap('you')} label={t.payYouTab} style={styles.you}>
          <View style={styles.tabIcon}>
            <SymbolView name={icons.you} size={24} tintColor={colors.muted} />
          </View>
          <AppText variant="small" maxFontSizeMultiplier={1.3}>
            {t.payYouTab}
          </AppText>
        </Spot>
      </Pointed>
    </View>
  );
}

/** A shop, a coin and a happy customer. */
function Scene() {
  const { pay, card, ink, companion, action, faces } = colors;
  return (
    <Svg width={132} height={84} viewBox="0 0 132 84" aria-hidden>
      <Path d="M0 84V68c24-16 52-14 74-8s40 2 58-6v30z" fill={colors.payHill} />
      <Rect x={62} y={32} width={48} height={38} rx={2} fill={card} />
      <Rect x={68} y={46} width={15} height={24} rx={2} fill={pay} />
      <Rect x={88} y={46} width={17} height={13} rx={2} fill={colors.payHill} />
      <Path d="M58 20h56l4 14H54z" fill={pay} />
      <Path d="M54 34h16a8 8 0 0 1-16 0zM86 34h16a8 8 0 0 1-16 0z" fill={pay} />
      <Path d="M70 34h16a8 8 0 0 1-16 0zM102 34h16a8 8 0 0 1-16 0z" fill={card} />
      <Path d="M26 48l-9-11M38 48l9-11" stroke={faces[0]} strokeWidth={4} strokeLinecap="round" />
      <Circle cx={32} cy={35} r={6.5} fill={faces[0]} />
      <Path d="M25.5 35a6.5 6.5 0 0 1 13 0c-3-3-9-3-13 0z" fill={ink} />
      <Path d="M25 45h14l4 26H21z" fill={action} />
      <Path d="M28 71v7M36 71v7" stroke={ink} strokeWidth={4} strokeLinecap="round" />
      <Circle cx={46} cy={16} r={10} fill={companion} />
      <Path
        d="M42 11.5h8M42 15h8M44.5 11.5c5 0 5 7 0 7h-2l6 4"
        stroke={ink}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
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
    backgroundColor: colors.card,
  },
  searchWords: { flex: 1, color: colors.muted },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingLeft: spacing.lg,
    borderRadius: radius.tile,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: colors.paySoft,
  },
  bannerWords: { flex: 1, alignSelf: 'center', paddingVertical: spacing.sm, paddingRight: spacing.xs },
  bannerDetail: { color: colors.ink },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  box: { flexGrow: 1, flexBasis: '20%' },
  boxLarge: { flexBasis: '40%' },
  tile: { alignItems: 'center', gap: spacing.xs, borderRadius: radius.tile },
  square: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.tile,
    borderCurve: 'continuous',
    backgroundColor: colors.pay,
  },
  tileLabel: { textAlign: 'center', color: colors.ink, lineHeight: 21 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pillBox: { flexGrow: 1, flexBasis: '45%' },
  pill: {
    minHeight: layout.touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.full,
    backgroundColor: colors.card,
  },
  pillIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.page,
  },
  pillLabel: { flex: 1, color: colors.ink },
  service: {
    minHeight: layout.touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    borderRadius: radius.control,
  },
  people: { gap: spacing.sm },
  peopleCard: { padding: spacing.md, borderRadius: radius.card, backgroundColor: colors.card },
  face: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  letter: { color: colors.onAction },
  tabs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.card,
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
    backgroundColor: colors.paySoft,
  },
  hereLabel: { color: colors.ink },
  scan: {
    minHeight: layout.touch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.tile,
    borderCurve: 'continuous',
    backgroundColor: colors.pay,
  },
  scanLabel: { color: colors.onAction },
});
