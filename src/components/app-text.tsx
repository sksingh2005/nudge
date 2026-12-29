import { useScriptFont } from '@/script-fonts';
import { useLargeText } from '@/text-size';
import { Text, type TextProps } from 'react-native';

import { layout, type } from '@/theme';

export function AppText({
  variant = 'body',
  style,
  ...props
}: TextProps & { variant?: keyof typeof type }) {
  const large = useLargeText();
  const base = type[variant];
  const fontFamily = useScriptFont(base.fontFamily);
  const enlarged = large && { fontSize: Math.round(base.fontSize * layout.readingScale), lineHeight: Math.round(base.lineHeight * layout.readingScale) };
  return <Text style={[base, { fontFamily }, enlarged, style]} {...props} />;
}
