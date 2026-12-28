import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Rect } from 'react-native-svg';

import { Press } from '@/components/press';
import { AppText } from '@/components/app-text';
import { Pointed } from '@/components/highlight';
import { Button } from '@/components/button';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useStrings } from '@/i18n/language';
import { actedWait, motion } from '@/motion';
import type { ScanStep } from '@/recipe/types';
import { usePractice, usePracticeNav } from '@/screens/practice/provider';
import { StepScreen } from '@/screens/practice/step-screen';
import { colors, radius, spacing } from '@/theme';

/** A pretend camera. It never opens the real one. */
export function ScanScreen({ step }: { step: ScanStep }) {
  const t = useStrings();
  const { attempt, language } = usePractice();
  const { goOn } = usePracticeNav();
  const reducedMotion = useReducedMotion();
  const [reading, setReading] = useState(false);

  useEffect(() => {
    if (!reading) return;
    const timer = setTimeout(() => {
      setReading(false);
      goOn(step.id);
    }, actedWait.scan);
    return () => clearTimeout(timer);
    // The camera reads once for each tap.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reading]);

  return (
    <StepScreen
      id={step.id}
      title={step.title[language]}
      footer={
        <Pointed at="done">
          <Button
            label={reading ? t.reading : step.point[language]}
            disabled={reading}
            onPress={() => setReading(true)}
          />
        </Pointed>
      }
    >
      <Pointed at="camera" style={styles.camera}>
        <Press
          testID="scan-poster"
          label={step.point[language]}
          disabled={reading}
          onPress={() => setReading(true)}
          style={[styles.poster, (reading || reducedMotion) && styles.near]}
        >
          {(['top', 'bottom'] as const).flatMap((y) =>
            (['left', 'right'] as const).map((x) => (
              <View
                key={x + y}
                aria-hidden
                style={[
                  styles.corner,
                  {
                    [x]: -8,
                    [y]: -8,
                    borderLeftWidth: x === 'left' ? 4 : 0,
                    borderRightWidth: x === 'right' ? 4 : 0,
                    borderTopWidth: y === 'top' ? 4 : 0,
                    borderBottomWidth: y === 'bottom' ? 4 : 0,
                  },
                ]}
              />
            )),
          )}
          <AppText variant="control" style={styles.name}>
            {attempt.recipe.route.to[language]}
          </AppText>
          <View>
            <PretendCode />
            {reading && (
              <Animated.View
                style={[
                  styles.beam,
                  !reducedMotion && {
                    animationName: {
                      from: { transform: [{ translateY: 0 }] },
                      to: { transform: [{ translateY: SIZE - 4 }] },
                    },
                    animationDuration: actedWait.scan / 2,
                    animationIterationCount: 2,
                    animationDirection: 'alternate',
                    animationTimingFunction: motion.easeOut,
                  },
                ]}
              />
            )}
          </View>
        </Press>
      </Pointed>
    </StepScreen>
  );
}

const SIZE = 168;
const CELLS = 21;

/** Looks like a QR code and holds nothing, so that no real app can read it. */
function PretendCode() {
  const corner = (x: number, y: number) => (
    <Svg key={`${x}-${y}`} x={x} y={y} width={7} height={7}>
      <Rect width={7} height={7} fill={colors.ink} />
      <Rect x={1} y={1} width={5} height={5} fill={colors.card} />
      <Rect x={2} y={2} width={3} height={3} fill={colors.ink} />
    </Svg>
  );
  return (
    <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${CELLS} ${CELLS}`} aria-hidden>
      {dots.map(([x, y]) => (
        <Rect key={`${x},${y}`} x={x} y={y} width={1.03} height={1.03} fill={colors.ink} />
      ))}
      {corner(0, 0)}
      {corner(CELLS - 7, 0)}
      {corner(0, CELLS - 7)}
    </Svg>
  );
}

const dots = Array.from(
  { length: CELLS * CELLS },
  (_, i) => [i % CELLS, Math.floor(i / CELLS)] as const,
).filter(
  ([x, y]) => !(x < 8 && (y < 8 || y > 12)) && !(x > 12 && y < 8) && (x * 7 + y * 13 + x * y * 3) % 5 < 2,
);

const styles = StyleSheet.create({
  corner: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderColor: colors.payHill,
    borderRadius: radius.control,
  },
  camera: {
    flexGrow: 1,
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    backgroundColor: colors.ink,
  },
  poster: {
    overflow: 'visible',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.control,
    backgroundColor: colors.card,
    transform: [{ scale: 0.88 }],
    transitionProperty: 'transform',
    transitionDuration: motion.sheet,
  } as object,
  near: { transform: [{ scale: 1 }] },
  name: { textAlign: 'center' },
  beam: { position: 'absolute', top: 0, left: 0, right: 0, height: 4, backgroundColor: colors.pay },
});
