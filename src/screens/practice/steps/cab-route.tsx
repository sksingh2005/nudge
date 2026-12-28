import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { words as t } from '@/recipe/pay-home';
import { usePractice } from '@/screens/practice/provider';
import { colors, radius, spacing } from '@/theme';
import { Neighbourhood } from './map-view';

export function CabRoute({ compact }: { compact: boolean }) {
  const { language, session: { choices } } = usePractice();
  const rail = choices.destination === 'rail';
  const back = choices.pickup === 'back';
  const start = back ? 80 : 120;
  const end = rail ? 280 : 340;
  const route = 'M' + start + ' 215V173H224V135H' + end;
  const pickup = back ? t('पिछला गेट', 'मागचं गेट', 'Back gate') : t('मेन गेट', 'मुख्य गेट', 'Main gate');
  const drop = rail ? t('रेलवे स्टेशन', 'रेल्वे स्टेशन', 'Railway station') : t('बस अड्डा', 'बस स्थानक', 'Bus stand');
  return <View style={[styles.map, compact && { minHeight: 144 }]}>
    <View aria-hidden style={StyleSheet.absoluteFill}>
      <Svg viewBox="20 64 360 200" width="100%" height="100%" preserveAspectRatio="none">
        <Neighbourhood l={language} />
        {choices.pickup && choices.destination && <>
          <Path d={route} fill="none" stroke={colors.card} strokeWidth={10} />
          <Path d={route} fill="none" stroke={colors.ink} strokeWidth={5} />
        </>}
        {[80, 120].map(x => <Circle key={x} cx={x} cy={215} r={choices.pickup && start === x ? 9 : 5}
          fill={choices.pickup && start === x ? colors.action : colors.muted} stroke={colors.card} strokeWidth={3} />)}
        {choices.destination && <Rect x={end - 8} y={127} width={16} height={16} rx={3} fill={colors.ink} stroke={colors.card} strokeWidth={3} />}
      </Svg>
    </View>
    <AppText variant="control" style={styles.end}>{choices.destination ? drop[language] : t('कहाँ तक?', 'कुठपर्यंत?', 'Where to?')[language]}</AppText>
    <AppText variant="control" style={styles.start}>{choices.pickup ? pickup[language] : t('गुलाब अपार्टमेंट', 'गुलाब अपार्टमेंट', 'Gulab Apartments')[language]}</AppText>
  </View>;
}

const styles = StyleSheet.create({
  map: { minHeight: 190, borderRadius: radius.tile, overflow: 'hidden', justifyContent: 'space-between', padding: spacing.sm, gap: spacing.xxl },
  end: { alignSelf: 'flex-end', backgroundColor: colors.ink, color: colors.card, borderRadius: radius.control, paddingHorizontal: spacing.md },
  start: { alignSelf: 'flex-start', backgroundColor: colors.card, borderRadius: radius.control, paddingHorizontal: spacing.md },
});
