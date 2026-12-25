import { Link, type Href } from 'expo-router';
import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme';

/** What a pressed or hovered area turns to, over a light background. */
const RIPPLE = 'rgba(23, 48, 43, 0.12)';

/**
 * A link with each platform's own touch feedback: a ripple on Android, a dim
 * on iOS, and a hover outline on the web.
 *
 * The outer style must be a plain object, because Link with asChild drops a
 * Pressable style that is written as a function and rejects an array.
 */
export function PressLink({
  href,
  dismissTo,
  label,
  style,
  children,
}: PropsWithChildren<{
  href: Href;
  dismissTo?: boolean;
  label: string;
  style: StyleProp<ViewStyle>;
}>) {
  const { borderRadius, borderCurve, flexGrow, flexBasis } = StyleSheet.flatten(style) ?? {};
  return (
    <Link href={href} dismissTo={dismissTo} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={label}
        android_ripple={{ color: RIPPLE, foreground: true }}
        style={{ borderRadius, borderCurve, flexGrow, flexBasis, overflow: 'hidden' }}>
        {(state) => {
          // The web adds hovered to the state. The shared type does not list it.
          const { pressed, hovered = false } = state as { pressed: boolean; hovered?: boolean };
          const dim = pressed && process.env.EXPO_OS !== 'android';
          return (
            <View style={[style, styles.inner, hovered && styles.hovered, dim && styles.dim]}>{children}</View>
          );
        }}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  // The outer box already holds the row sizing. Here it would set the height.
  inner: { flexGrow: 1, flexBasis: 'auto' },
  hovered: { boxShadow: `inset 0 0 0 2px ${colors.action}` },
  dim: { opacity: 0.7 },
});
