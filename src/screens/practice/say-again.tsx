import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { useSpeaking } from '@/audio/speaking';
import { AppText } from '@/components/app-text';
import { Press } from '@/components/press';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useStrings } from '@/i18n/language';
import { motion } from '@/motion';
import { colors, layout, radius, spacing } from '@/theme';

/** Says the companion's line again. Its picture turns into sound bars while the companion speaks. */
export function SayAgain({ onPress, small = false }: { onPress: () => void; /** Only the picture. */ small?: boolean }) {
  const t = useStrings();
  const speaking = useSpeaking();
  return (
    <Press testID="companion-repeat" label={t.sayAgain} onPress={onPress} style={[styles.button, small && styles.small]}>
      <View style={styles.picture}>
        {speaking ? (
          <SoundBars />
        ) : (
          <SymbolView
            name={{ ios: 'speaker.wave.2.fill', android: 'volume_up', web: 'volume_up' }}
            size={26}
            tintColor={colors.ink}
          />
        )}
      </View>
      {!small && <AppText
        variant="control"
        maxFontSizeMultiplier={layout.pinnedTextScale}
        style={{ flexShrink: 1, minWidth: 0 }}>
        {t.sayAgain}
      </AppText>}
    </Press>
  );
}

function SoundBars() {
  const reducedMotion = useReducedMotion();
  return (
    <View style={styles.bars} aria-hidden>
      {[0, 1, 2, 3].map((bar) => (
        <Animated.View
          key={bar}
          style={[
            styles.bar,
            { transform: [{ scaleY: bar % 2 ? 1 : 0.55 }] },
            !reducedMotion && {
              animationName: { from: { transform: [{ scaleY: 0.3 }] }, to: { transform: [{ scaleY: 1 }] } },
              animationDuration: motion.soundBar + bar * 70,
              animationIterationCount: 'infinite',
              animationDirection: 'alternate',
              animationTimingFunction: 'ease-in-out',
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    flexShrink: 1,
    minHeight: layout.touch,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.sm,
    marginTop: spacing.xs,
    marginLeft: -spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.control,
  },
  small: { flexShrink: 0, minWidth: layout.touch, marginTop: 0, justifyContent: 'center' },
  picture: { flexShrink: 0, width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  bars: { height: 22, flexDirection: 'row', alignItems: 'center', gap: 3 },
  bar: { width: 4, height: 22, borderRadius: 2, backgroundColor: colors.ink },
});
