import { createContext, use, useEffect, useRef, type ComponentRef, type PropsWithChildren } from 'react';
import {
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollView,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';

import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { motion } from '@/motion';
import type { Point } from '@/recipe/types';
import { colors, radius } from '@/theme';

type ViewRef = ComponentRef<typeof View>;

/** Scrolls a page until the ringed part is in view. */
export const RevealContext = createContext<(target: ViewRef | null, onlyIfHidden?: boolean) => void>(() => {});
/** The part that the companion is talking about right now. */
export const PointContext = createContext<Point | undefined>(undefined);

/** For a page that scrolls. Give `content` to the view around everything inside the ScrollView. */
export function useReveal() {
  const reducedMotion = useReducedMotion();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const content = useRef<ViewRef>(null);
  const viewHeight = useRef(0);
  const offset = useRef(0);
  return {
    scroll,
    content,
    onLayout: ({ nativeEvent }: LayoutChangeEvent) => {
      viewHeight.current = nativeEvent.layout.height;
    },
    onScroll: ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
      offset.current = nativeEvent.contentOffset.y;
    },
    reveal: (target: ViewRef | null, onlyIfHidden = false) => {
      if (!target || !content.current) return;
      target.measureLayout(content.current, (_x, y, _width, height) => {
        const seen = y >= offset.current && y + height <= offset.current + viewHeight.current;
        if (onlyIfHidden && seen) return;
        // Start tall sections at the first row so large text never hides the beginning.
        const centred = y - Math.max(8, (viewHeight.current - height) / 2);
        scroll.current?.scrollTo({ y: Math.max(0, centred), animated: !reducedMotion });
      });
    },
  };
}

function useRevealed(on: boolean, onlyIfHidden = false) {
  const reveal = use(RevealContext);
  const target = useRef<ViewRef>(null);
  useEffect(() => {
    if (!on) return;
    // By then the companion's words have taken their space.
    const timer = setTimeout(() => reveal(target.current, onlyIfHidden), motion.strip);
    return () => clearTimeout(timer);
    // reveal is new on every render, and scrolling again would fight the learner's finger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on]);
  return target;
}

type RingProps = PropsWithChildren<{ style?: StyleProp<ViewStyle> }>;

/** Rings the one control that the companion points to, and scrolls it into view. */
export function Highlight({ on, style, children }: RingProps & { on: boolean }) {
  const reducedMotion = useReducedMotion();
  const target = useRevealed(on);
  return (
    <View ref={target} collapsable={false} style={style}>
      {children}
      {on && (
        <Animated.View
          style={[
            styles.ring,
            {
              animationName: reducedMotion ? { from: { opacity: 0 } } : { '50%': { transform: [{ scale: 1.12 }] } },
              animationDuration: motion.ring,
              animationIterationCount: reducedMotion ? 1 : 2,
              animationTimingFunction: 'ease-in-out',
            },
          ]}>
          <View style={styles.ringInner} />
        </Animated.View>
      )}
    </View>
  );
}

/**
 * A part of a page that the companion can describe. While a beat is about it, a
 * ring closes in on it and glows twice. The ring takes the shape of the part.
 */
export function Pointed({
  at,
  corner = radius.card,
  room = 8,
  style,
  children,
}: RingProps & {
  at: Point;
  /** Space between the part and the outside of its ring. */ room?: number;
  corner?: number;
}) {
  const reducedMotion = useReducedMotion();
  const on = use(PointContext) === at;
  const target = useRevealed(on, true);
  const shape = { borderRadius: Math.min(corner + room, radius.full) };
  return (
    <View ref={target} collapsable={false} style={style}>
      {children}
      {on && (
        <Animated.View
          testID={`ring-${at}`}
          style={[
            styles.ring,
            { inset: -room },
            shape,
            {
              animationName: { from: { opacity: 0, transform: [{ scale: reducedMotion ? 1 : 1.06 }] } },
              animationDuration: motion.sheet,
              animationTimingFunction: motion.easeOut,
            },
          ]}>
          <Animated.View
            style={[
              styles.glow,
              shape,
              !reducedMotion && {
                animationName: { '50%': { opacity: 1 } },
                animationDuration: motion.ring * 2,
                animationIterationCount: 2,
                animationTimingFunction: 'ease-in-out',
              },
            ]}
          />
          <View style={[styles.ringInner, { borderRadius: Math.min(corner + room - 2, radius.full) }]} />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
    inset: -3,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: radius.card + 3,
    pointerEvents: 'none',
  },
  ringInner: {
    flex: 1,
    borderWidth: 4,
    borderColor: colors.companion,
    borderRadius: radius.card + 1,
  },
  glow: { position: 'absolute', inset: -2, opacity: 0.35, boxShadow: `0 0 14px 5px ${colors.companion}` },
});
