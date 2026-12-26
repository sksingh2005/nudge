import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { names, type Name } from '@/companion/address';
import { tapHaptic } from '@/haptics';
import { useLanguage, useStrings } from '@/i18n/language';
import { setName, useSavedName } from '@/learner';
import { colors, layout, radius, spacing } from '@/theme';

/** What the companion should call the learner. */
export function NameList() {
  const t = useStrings();
  const language = useLanguage() ?? 'hi';
  const saved = useSavedName();
  const choices: [Name | 'none', string][] = [
    ...(Object.keys(names) as Name[]).map((name): [Name, string] => [name, names[name][language]]),
    ['none', t.noName],
  ];
  return (
    <View style={styles.list}>
      {choices.map(([name, label]) => (
        <Press
          key={name}
          label={label}
          selected={name === saved}
          onPress={() => {
            tapHaptic();
            setName(name);
          }}
          style={[styles.row, name === saved && styles.chosen]}>
          <AppText variant="title">{label}</AppText>
        </Press>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  row: {
    minHeight: layout.touch,
    padding: spacing.xl,
    borderWidth: 2,
    borderColor: colors.card,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
  },
  chosen: { borderColor: colors.action },
});
