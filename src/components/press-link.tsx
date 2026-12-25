import { Link, type Href } from 'expo-router';
import type { PropsWithChildren } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

/**
 * A link that dims while pressed. The style sits on an inner view, because
 * Link with asChild drops a Pressable style that is written as a function.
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
  return (
    <Link href={href} dismissTo={dismissTo} asChild>
      <Pressable accessibilityRole="link" accessibilityLabel={label}>
        {({ pressed }) => <View style={[style, pressed && { opacity: 0.7 }]}>{children}</View>}
      </Pressable>
    </Link>
  );
}
