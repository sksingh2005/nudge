import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Pointed } from '@/components/highlight';
import { Press } from '@/components/press';
import { useStrings } from '@/i18n/language';
import { payTheme, colors, layout, radius, spacing } from '@/theme';

/** Ten digits, a key to erase and a green tick, as payment apps have. The bus payment can use it too. */
export function Keypad({
  practiceDigits,
  onDigit,
  onErase,
  onDone,
  canFinish,
  highlightErase = false,
  tight = false,
}: {
  practiceDigits?: string;
  onDigit: (digit: string) => void;
  onErase: () => void;
  onDone: () => void;
  canFinish: boolean;
  highlightErase?: boolean;
  /** Closer keys of the same size, for a short phone. */
  tight?: boolean;
}) {
  const t = useStrings();
  const digit = (value: string) => (
    <View key={value} style={styles.cell}>
      <Press label={value} onPress={() => onDigit(value)} style={[styles.key, styles.fill]}>
        <AppText variant="title" maxFontSizeMultiplier={1.4}>
          {value}
        </AppText>
      </Press>
    </View>
  );
  return (
    <Pointed at="keypad" style={[styles.pad, tight && styles.tight]}>
      {(practiceDigits ? [practiceDigits] : ['123', '456', '789']).map((row) => (
        <View key={row} style={styles.row}>
          {[...row].map(digit)}
        </View>
      ))}
      <View style={styles.row}>
        <Pointed at="erase" room={5} style={styles.cell}>
          <Press label={t.erase} onPress={onErase} style={[styles.key, styles.fill, highlightErase && styles.ringed]}>
            <SymbolView
              name={{ ios: 'delete.left', android: 'backspace', web: 'backspace' }}
              size={28}
              tintColor={payTheme.text}
            />
          </Press>
        </Pointed>
        {!practiceDigits && digit('0')}
        <Pointed at="done" room={5} style={styles.cell}>
          <Press
            label={t.ok}
            disabled={!canFinish}
            onPress={onDone}
            style={[styles.key, styles.fill, styles.done, !canFinish && styles.waiting]}>
            <SymbolView
              name={{ ios: 'checkmark', android: 'check', web: 'check' }}
              size={30}
              tintColor={canFinish ? colors.onAction : colors.muted}
            />
          </Press>
        </Pointed>
      </View>
    </Pointed>
  );
}

const styles = StyleSheet.create({
  pad: { gap: spacing.sm },
  tight: { gap: 2 },
  row: { flexDirection: 'row', gap: spacing.sm },
  cell: { flex: 1 },
  // Inside a cell, `flex` would work on the height.
  fill: { flex: undefined },
  key: {
    flex: 1,
    minHeight: layout.touch,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: payTheme.card,
    borderRadius: radius.control,
    borderCurve: 'continuous',
    backgroundColor: payTheme.card,
  },
  ringed: { borderColor: colors.companion },
  done: { borderColor: colors.action, backgroundColor: colors.action },
  waiting: { borderColor: colors.actionSoft, backgroundColor: colors.actionSoft },
});
