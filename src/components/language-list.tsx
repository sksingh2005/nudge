import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { tapHaptic } from '@/haptics';
import { setLanguage, useLanguage } from '@/i18n/language';
import { languages, type Language } from '@/i18n/strings';
import { colors, layout, radius, spacing } from '@/theme';

/** The list of languages. It shows on first launch and on the language screen. */
export function LanguageList({ onChoose }: { onChoose?: () => void }) {
  const chosen = useLanguage();

  function choose(code: Language) {
    tapHaptic();
    setLanguage(code);
    onChoose?.();
  }

  return (
    <View style={styles.list}>
      {languages.map(({ code, name, invite }) => (
        <Pressable
          key={code}
          testID={`language-${code}`}
          accessibilityRole="button"
          accessibilityLabel={name}
          accessibilityState={{ selected: code === chosen }}
          accessibilityLanguage={code}
          android_ripple={{ color: colors.ripple, foreground: true }}
          onPress={() => choose(code)}
          style={({ pressed }) => [
            styles.row,
            code === chosen && styles.chosen,
            pressed && process.env.EXPO_OS !== 'android' && styles.dim,
          ]}>
          <View style={styles.words}>
            <AppText variant="title">{name}</AppText>
            <AppText style={styles.invite}>{invite}</AppText>
          </View>
          {code === chosen && (
            <SymbolView
              name={{ ios: 'checkmark', android: 'check', web: 'check' }}
              size={28}
              tintColor={colors.action}
            />
          )}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  row: {
    minHeight: layout.touch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
    borderWidth: 2,
    borderColor: colors.card,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
    overflow: 'hidden',
  },
  chosen: { borderColor: colors.action },
  dim: { opacity: 0.7 },
  words: { flex: 1 },
  invite: { color: colors.muted },
});
