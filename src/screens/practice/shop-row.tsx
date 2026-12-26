import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { useAccent } from '@/components/accent';
import { AppText } from '@/components/app-text';
import { colors, radius, spacing } from '@/theme';

/** The first letter with its vowel sign, so that मीना is मी and not a bare म. */
export const firstLetter = (name: string) => name.match(/^.[\u0900-\u0903\u093a-\u094f]*/)?.[0] ?? '';

/** Who gets the money, with the first letter of the name as payment apps show it. */
export function ShopRow({
  name,
  detail,
  unknown = false,
  centred = false,
}: {
  name: string;
  detail: string;
  unknown?: boolean;
  centred?: boolean;
}) {
  const accent = useAccent();
  return (
    <View style={[styles.row, centred && styles.column]}>
      <View style={[styles.badge, { backgroundColor: unknown ? colors.page : accent }]}>
        {unknown ? (
          <SymbolView
            name={{ ios: 'person.fill.questionmark', android: 'person', web: 'person' }}
            size={28}
            tintColor={colors.ink}
          />
        ) : (
          <AppText variant="lead" maxFontSizeMultiplier={1.2} style={styles.letter}>
            {firstLetter(name)}
          </AppText>
        )}
      </View>
      <View style={centred ? styles.middle : styles.words}>
        <AppText variant="lead">{name}</AppText>
        <AppText variant="small">{detail}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  badge: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  letter: { color: colors.onAction },
  words: { flex: 1 },
  column: { flexDirection: 'column', gap: 0 },
  middle: { alignItems: 'center' },
});
