import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { useVoiceLevel } from '@/audio/speaking';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { motion } from '@/motion';
import { colors } from '@/theme';

const quietest = -50;
const shape = [0.5, 0.8, 1, 0.8, 0.5];

/** Bars that follow the learner's voice, so they can see that they are heard. */
export function VoiceLevel() {
  const metering = useVoiceLevel() ?? quietest;
  const reduced = useReducedMotion();
  const level = Math.min(1, Math.max(0, 1 - metering / quietest));
  return (
    <View style={styles.bars} aria-hidden>
      {shape.map((share, bar) => (
        <Animated.View
          key={bar}
          style={[
            styles.bar,
            {
              transform: [{ scaleY: 0.2 + 0.8 * level * share }],
              transitionProperty: 'transform',
              transitionDuration: reduced ? 0 : motion.voiceLevel,
              transitionTimingFunction: 'ease-out',
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bars: { height: 36, flexDirection: 'row', alignItems: 'center', gap: 5 },
  bar: { width: 6, height: 36, borderRadius: 3, backgroundColor: colors.ink },
});
