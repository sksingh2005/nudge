import type { ComponentRef, Ref } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme';

/** A button with each platform's own touch feedback: a ripple on Android, a dim elsewhere. */
export function Press({
  label,
  selected,
  style,
  ...props
}: Omit<PressableProps, 'style'> & {
  label: string;
  ref?: Ref<ComponentRef<typeof Pressable>>;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-selected={selected}
      android_ripple={{ color: colors.ripple, foreground: true }}
      style={({ pressed }) => [
        { overflow: 'hidden' },
        style,
        pressed && process.env.EXPO_OS !== 'android' && { opacity: 0.7 },
      ]}
      {...props}
    />
  );
}
