import type { ReactNode } from 'react';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme';

const { action, actionSoft, card, ink } = colors;

/** Small pictures of each task. They are decoration, so screen readers skip them. */
const pictures = {
  safety: (
    <G>
      <Path d="M40 6L69 17V36Q69 61 40 75Q11 61 11 36V17Z" fill={action} />
      <Path d="M25 39L36 50L56 28" stroke={card} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </G>
  ),
  maps: (
    <G>
      <Path d="M5 24L27 15L53 24L75 15V65L53 74L27 65L5 74Z" fill={actionSoft} />
      <Path d="M40 60Q17 34 17 25A23 23 0 1 1 63 25Q63 34 40 60Z" fill={action} />
      <Circle cx={40} cy={25} r={9} fill={card} />
    </G>
  ),
  doctor: (
    <G>
      <Rect x={10} y={13} width={60} height={57} rx={12} fill={action} />
      <Path d="M40 25V57M24 41H56" stroke={card} strokeWidth={10} strokeLinecap="round" />
    </G>
  ),
  gas: (
    <G>
      <Rect x={27} y={7} width={26} height={18} rx={5} stroke={ink} strokeWidth={5} fill="none" />
      <Rect x={23} y={62} width={34} height={11} rx={3} fill={ink} />
      <Rect x={16} y={19} width={48} height={47} rx={14} fill={action} />
      <Path d="M17 41H63" stroke={card} strokeWidth={5} />
    </G>
  ),
  cab: (
    <G>
      <Rect x={14} y={48} width={12} height={22} rx={5} fill={ink} />
      <Rect x={54} y={48} width={12} height={22} rx={5} fill={ink} />
      <Path d="M10 40L20 16Q21 12 26 12H54Q59 12 60 16L70 40V59H10Z" fill={action} />
      <Path d="M20 35L26 19H54L60 35Z" fill={card} />
      <Circle cx={23} cy={47} r={5} fill={card} />
      <Circle cx={57} cy={47} r={5} fill={card} />
    </G>
  ),
  shopping: (
    <G>
      <Rect x={11} y={22} width={58} height={51} rx={10} fill={action} />
      <Path d="M26 30V18a14 14 0 0 1 28 0v12" stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />
      <Path d="M27 46q13 17 26 0" stroke={card} strokeWidth={4} fill="none" strokeLinecap="round" />
    </G>
  ),
  ticket: (
    <G transform="rotate(-8 40 40)">
      <Path
        d="M10 20h60a4 4 0 0 1 4 4v9a7 7 0 0 0 0 14v9a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4v-9a7 7 0 0 0 0-14v-9a4 4 0 0 1 4-4z"
        fill={action}
      />
      <Line x1={53} y1={26} x2={53} y2={55} stroke={card} strokeWidth={2.5} strokeDasharray="4 4" />
      <Circle cx={20} cy={33} r={3.5} fill={card} />
      <Line x1={27} y1={33} x2={36} y2={33} stroke={card} strokeWidth={2.5} />
      <Circle cx={43} cy={33} r={3.5} fill={card} />
      <Rect x={16} y={44} width={30} height={4} rx={2} fill={actionSoft} />
      <Rect x={16} y={51} width={18} height={4} rx={2} fill={actionSoft} />
    </G>
  ),
  upi: (
    <G>
      <Rect x={20} y={5} width={40} height={70} rx={8} fill={ink} />
      <Rect x={24} y={12} width={32} height={56} rx={4} fill={card} />
      <Circle cx={40} cy={32} r={13} fill={action} />
      <Path
        d="M35 26h10M35 30.5h10M38 26c6 0 6 9 0 9h-3l8 6"
        stroke={card}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Rect x={29} y={52} width={22} height={9} rx={3} fill={action} />
    </G>
  ),
  food: (
    <G>
      <Path
        d="M27 28c-5-6 5-10 0-17M40 28c-5-6 5-10 0-17M53 28c-5-6 5-10 0-17"
        stroke={action}
        strokeWidth={3.5}
        strokeLinecap="round"
        fill="none"
      />
      <Path d="M14 40a26 11 0 0 1 52 0z" fill={actionSoft} />
      <Path d="M6 39h68c0 16-9 27-21 30H27C15 66 6 55 6 39z" fill={action} />
      <Path d="M16 47c2 6 5 10 10 13" stroke={actionSoft} strokeWidth={3} strokeLinecap="round" fill="none" />
      <Rect x={24} y={68} width={32} height={6} rx={3} fill={ink} />
    </G>
  ),
  bus: (
    <G>
      <Rect x={5} y={18} width={70} height={42} rx={8} fill={action} />
      <Rect x={11} y={25} width={14} height={14} rx={3} fill={card} />
      <Rect x={29} y={25} width={14} height={14} rx={3} fill={card} />
      <Path d="M50 25h16a3 3 0 0 1 3 3v24H47V28a3 3 0 0 1 3-3z" fill={actionSoft} />
      <Line x1={58} y1={25} x2={58} y2={52} stroke={action} strokeWidth={2} />
      <Rect x={11} y={46} width={32} height={3.5} rx={1.75} fill={actionSoft} />
      <Circle cx={21} cy={61} r={8} fill={ink} />
      <Circle cx={21} cy={61} r={3} fill={card} />
      <Circle cx={58} cy={61} r={8} fill={ink} />
      <Circle cx={58} cy={61} r={3} fill={card} />
    </G>
  ),
  train: (
    <G>
      <Path d="M4 20h44c15 0 27 14 27 30v4a4 4 0 0 1-4 4H4z" fill={action} />
      <Path d="M50 27c9 2 15 8 18 16H50z" fill={actionSoft} />
      <Rect x={9} y={27} width={14} height={14} rx={3} fill={card} />
      <Rect x={28} y={27} width={14} height={14} rx={3} fill={card} />
      <Rect x={4} y={48} width={71} height={3.5} fill={actionSoft} />
      <Circle cx={17} cy={60} r={6} fill={ink} />
      <Circle cx={35} cy={60} r={6} fill={ink} />
      <Circle cx={58} cy={60} r={6} fill={ink} />
      <Rect x={2} y={67} width={76} height={4} rx={2} fill={ink} />
    </G>
  ),
} satisfies Record<string, ReactNode>;

export type Picture = keyof typeof pictures;

export function Art({ picture, size }: { picture: Picture; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 80 80" aria-hidden>
      {pictures[picture]}
    </Svg>
  );
}
