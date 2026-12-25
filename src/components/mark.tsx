import Svg, { Circle, Rect } from 'react-native-svg';

import { colors } from '@/theme';

/** The Nudge mark: the companion, in marigold, gently tips a card. */
export function Mark({ size = 36 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <Rect x={44} y={14} width={38} height={70} rx={11} fill={colors.action} transform="rotate(14 63 84)" />
      <Circle cx={27} cy={62} r={20} fill={colors.companion} />
    </Svg>
  );
}
