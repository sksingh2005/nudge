import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { words } from '@/recipe/pay-home';
import { here } from '@/recipe/maps';
import type { ChooseStep } from '@/recipe/types';
import { usePractice } from '@/screens/practice/provider';
import { colors, layout, radius, spacing } from '@/theme';

const roads = 'M0 43H320 M0 139H320 M64 0V190 M240 0V190 M0 86H158V190 M110 0V86 M290 0V190 M0 170H320 M21 0V190 M199 0V139';
const paths = {
  walk: 'M64 139H240V43',
  car: 'M64 139V170H290V43H240',
  bus: 'M64 139V86H158V139H240V43',
};

type MapProps =
  | { step: ChooseStep; choose: (id: string) => void; preview?: never }
  | { preview: 'route' | 'location'; step?: never; choose?: never };

export function MapView({ step, choose, preview }: MapProps) {
  const { session, language } = usePractice();
  const picked = step && session.choices[step.field];
  const locating = step?.id === 'pinDot' || step?.id === 'liveDot';
  const searching = step?.id === 'place';
  const sharing = step?.id === 'stop';
  const turned = step?.id === 'turn';
  const path = step?.id === 'travel' && (picked === 'car' || picked === 'bus') ? paths[picked] : paths.walk;
  const dot = <View style={[styles.halo, locating && picked === 'here' && styles.selected]}>
    <View style={styles.dot} />
  </View>;

  return <View style={styles.map}>
    <Svg width="100%" height="100%" viewBox="0 0 320 190" preserveAspectRatio="none" aria-hidden>
      <Rect width={320} height={190} fill={colors.shopPaper} />
      <Rect x={24} y={90} width={101} height={76} rx={9} fill={colors.actionSoft} />
      <Rect x={204} y={49} width={80} height={50} rx={8} fill={colors.paySoft} />
      <Path d="M-10 8Q130 20 142 90T340 113" stroke={colors.payHill} strokeWidth={16} fill="none" />
      <Path d={roads} fill="none" stroke={colors.shopRule} strokeWidth={12} />
      <Path d={roads} fill="none" stroke={colors.card} strokeWidth={9} />
      {sharing && <>
        <Path d="M64 139H158" stroke={colors.pay} strokeWidth={4} strokeDasharray="5 5" />
        <Circle cx={64} cy={139} r={7} stroke={colors.pay} strokeWidth={3} fill={colors.card} />
      </>}
      {preview !== 'location' && !locating && !searching && !sharing && <>
        <Path d={path} fill="none" stroke={turned ? colors.line : colors.pay} strokeWidth={6} strokeLinejoin="round" />
        {turned && <Path d="M240 139V43" fill="none" stroke={colors.pay} strokeWidth={6} />}
        <Circle cx={240} cy={43} r={9} fill={colors.action} stroke={colors.card} strokeWidth={3} />
      </>}
    </Svg>
    <View style={[styles.target, { left: sharing ? '49.375%' : turned ? '75%' : '20%', top: '73.16%' }]}>
      {locating && choose ? <Press style={styles.hit} label={here[language]} selected={picked === 'here'} onPress={() => choose('here')}>{dot}</Press> : dot}
    </View>
    {searching && step && choose && step.options.map((place, index) => (
      <Press key={place.id} label={place.label[language]} selected={picked === place.id}
        style={[styles.pin, index === 0 ? styles.left : styles.right, picked === place.id && styles.selected]}
        onPress={() => choose(place.id)}>
        <AppText variant="small" numberOfLines={2} style={styles.label}>{place.label[language]}</AppText>
      </Press>
    ))}
    {sharing && <AppText variant="small" style={styles.updates}>
      {words('मीना को आपकी नई जगह दिखती है', 'मीनाला तुमची नवीन जागा दिसते', 'Meena can see your new position')[language]}
    </AppText>}
    {locating && <AppText variant="small" style={styles.park}>{here[language]}</AppText>}
  </View>;
}

const styles = StyleSheet.create({
  map: { width: '100%', aspectRatio: 320 / 190, minHeight: 170, borderRadius: radius.card, overflow: 'hidden' },
  target: { position: 'absolute', marginLeft: -layout.touch / 2, marginTop: -layout.touch / 2,
    width: layout.touch, height: layout.touch, alignItems: 'center', justifyContent: 'center' },
  hit: { width: layout.touch, height: layout.touch, alignItems: 'center', justifyContent: 'center' },
  halo: { padding: spacing.sm, borderRadius: radius.full, backgroundColor: colors.payHill },
  dot: { width: layout.icon, height: layout.icon, borderRadius: radius.full, backgroundColor: colors.pay, borderWidth: 3, borderColor: colors.card },
  pin: { position: 'absolute', top: '9%', width: '44%', minHeight: layout.touch, justifyContent: 'center',
    padding: spacing.xs, backgroundColor: colors.card, borderRadius: radius.control, borderWidth: 2, borderColor: colors.action },
  left: { left: '3%' }, right: { right: '3%' },
  selected: { backgroundColor: colors.actionSoft, borderWidth: 3, borderColor: colors.pay },
  label: { textAlign: 'center', color: colors.action },
  updates: { position: 'absolute', top: spacing.md, alignSelf: 'center', padding: spacing.sm, borderRadius: radius.control, backgroundColor: colors.card },
  park: { position: 'absolute', left: '30%', right: spacing.sm, bottom: '17%', padding: spacing.xs,
    borderRadius: radius.control, backgroundColor: colors.card },
});
