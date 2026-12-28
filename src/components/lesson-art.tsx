import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { layout } from '@/theme';

// Illustration pigments stay inside the artwork. UI surfaces come from the theme.
const pictures = {
  ticket: (
    <G fill="none" stroke="none" strokeLinecap="round" strokeLinejoin="round">
      <G transform="rotate(-4 50 40)">
        <Rect x={9} y={14} width={82} height={45} rx={10} fill="#195aaa" />
        <Rect x={9} y={10} width={82} height={44} rx={10} fill="#428bf2" />
        <Path d="M9 39h82v6H9z" fill="#ffcb48" />
        <Rect x={15} y={17} width={15} height={17} rx={3} fill="#effcff" />
        <Rect x={34} y={17} width={15} height={17} rx={3} fill="#cef0ff" />
        <Rect x={53} y={17} width={12} height={35} rx={2} fill="#183f72" />
        <Path d="M69 17h13q5 0 5 6v11H69z" fill="#c3eeff" />
        <Path d="M71 32l11-14h4L76 32" fill="white" />
        <Rect x={83} y={46} width={8} height={5} rx={2} fill="#fff3bc" />
        <Circle cx={25} cy={58} r={9} fill="#173446" />
        <Circle cx={25} cy={58} r={4} fill="#cedee4" />
        <Circle cx={73} cy={58} r={9} fill="#173446" />
        <Circle cx={73} cy={58} r={4} fill="#cedee4" />
      </G>
    </G>
  ),
  upi: (
    <G fill="none" stroke="none" strokeLinecap="round" strokeLinejoin="round">
      <G transform="rotate(10 50 38)">
        <Rect x={29} y={4} width={42} height={67} rx={9} fill="#153d45" />
        <Rect x={33} y={8} width={34} height={58} rx={6} fill="#f5fffd" />
        <Rect x={43} y={7} width={14} height={4} rx={2} fill="#153d45" />
        <Circle cx={50} cy={33} r={14} fill="#00906b" />
        <Path d="M44 25h12m-12 5h12m-9-5c9 0 9 10 0 10h-3l9 7" stroke="white" strokeWidth={2.5} />
        <Rect x={39} y={53} width={22} height={7} rx={3} fill="#15bb90" />
      </G>
      <Circle cx={73} cy={52} r={12} fill="#f3ad22" />
      <Circle cx={73} cy={50} r={10} fill="#ffdb60" />
      <Path d="M68 50l4 4 6-8" stroke="#795112" strokeWidth={3} />
    </G>
  ),
  safety: (
    <G fill="none" stroke="none" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M50 5L82 17V33Q82 59 50 72Q18 59 18 33V17Z" fill="#5037ab" />
      <Path d="M50 5L80 16V30Q80 55 50 67Q20 55 20 30V16Z" fill="#936df7" />
      <Path d="M50 5L80 16V30Q80 55 50 67Z" fill="#7152df" />
      <Path d="M36 34l10 10 18-21" stroke="white" strokeWidth={7} />
    </G>
  ),
  shopping: (
    <G fill="none" stroke="none" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M45 17h38l6 45H42z" fill="#df6641" />
      <Path d="M54 23v-8a10 10 0 0 1 20 0v8" stroke="#9b432b" strokeWidth={4} />
      <G transform="rotate(-7 40 40)">
        <Path d="M16 25h50l4 43H10z" fill="#f89a25" />
        <Path d="M16 25h43v43H10z" fill="#ffbd48" />
        <Path d="M25 32V20a11 11 0 0 1 22 0v12" stroke="#84431f" strokeWidth={4} />
        <Path d="M26 47q9 13 19 0" stroke="#84431f" strokeWidth={3} />
      </G>
    </G>
  ),
  food: (
    <G fill="none" stroke="none" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M37 19q-6-5 0-13m13 12q-6-5 0-14m13 15q-6-5 0-13" stroke="#c07654" strokeWidth={3} />
      <Path d="M16 40q2-16 17-13 8-11 20-3 10-7 19 3 10 0 12 13" fill="#ffbc37" />
      <Path d="M27 35l6-4m9 2l5-5m16 3l6 3" stroke="#188361" strokeWidth={5} />
      <Rect x={33} y={61} width={34} height={9} rx={4} fill="#a3382b" />
      <Path d="M11 37h78q-5 30-39 30T11 37" fill="#ed5a38" />
      <Path d="M14 44h72" stroke="#ffac76" strokeWidth={4} />
      <Path d="M25 50q3 6 12 9" stroke="#ffccb3" strokeWidth={4} />
    </G>
  ),
  cab: (
    <G fill="none" stroke="none" strokeLinecap="round" strokeLinejoin="round">
      <Circle cx={24} cy={58} r={9} fill="#173446" />
      <Circle cx={24} cy={58} r={4} fill="#cedee4" />
      <Circle cx={76} cy={58} r={9} fill="#173446" />
      <Circle cx={76} cy={58} r={4} fill="#cedee4" />
      <Rect x={42} y={6} width={16} height={10} rx={3} fill="#233a49" />
      <Path d="M7 45l11-9 9-18q3-6 9-6h28q6 0 9 6l9 18 11 9v14H7z" fill="#ed9211" />
      <Rect x={7} y={35} width={86} height={20} rx={7} fill="#ffca31" />
      <Path d="M24 34l7-14q1-3 6-3h26q5 0 6 3l7 14z" fill="#26536a" />
      <Path d="M29 33l9-15h10l-9 15" fill="#53849a" />
      <Rect x={39} y={45} width={22} height={6} rx={3} fill="#2d4047" />
      <G fill="white">
        <Circle cx={20} cy={45} r={6} />
        <Circle cx={80} cy={45} r={6} />
      </G>
    </G>
  ),
  doctor: (
    <G fill="none" stroke="none" strokeLinecap="round" strokeLinejoin="round">
      <Rect x={17} y={17} width={66} height={49} rx={10} fill="#197aa5" />
      <Path d="M38 17v-7h24v7" stroke="#204056" strokeWidth={6} />
      <Path d="M50 29v24M38 41h24" stroke="white" strokeWidth={9} />
    </G>
  ),
  gas: (
    <G fill="none" stroke="none" strokeLinecap="round" strokeLinejoin="round">
      <Rect x={38} y={7} width={24} height={17} rx={4} stroke="#823f36" strokeWidth={6} />
      <Rect x={27} y={19} width={46} height={50} rx={12} fill="#da5138" />
      <Path d="M28 43h44" stroke="#ffbd64" strokeWidth={6} />
    </G>
  ),
  foodUpi: (
    <G fill="none" stroke="none" strokeLinecap="round" strokeLinejoin="round">
      <Rect x={10} y={14} width={80} height={48} rx={9} fill="#157e64" />
      <Path d="M10 29h80" stroke="#a3ebca" strokeWidth={10} />
      <Circle cx={69} cy={47} r={7} fill="#ffd556" />
    </G>
  ),
};

export type LessonPicture = keyof typeof pictures;

export function LessonArt({ picture, compact }: { picture: LessonPicture; compact: boolean }) {
  const width = compact ? layout.compactArt : layout.lessonArt;
  return (
    <Svg width={width} height={width * 0.76} viewBox="0 0 100 76" aria-hidden>
      <Ellipse cx={50} cy={68} rx={36} ry={4} fill="#1b3433" opacity={0.11} />
      {pictures[picture]}
    </Svg>
  );
}

export function CompanionSun({ size = layout.sun }: { size?: number } = {}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" aria-hidden strokeLinecap="round" fill="none">
      <G stroke="#f4a222" strokeWidth={5}>
        <Path transform="rotate(0 50 50)" d="M50 5v6" />
        <Path transform="rotate(30 50 50)" d="M50 5v6" />
        <Path transform="rotate(60 50 50)" d="M50 5v6" />
        <Path transform="rotate(90 50 50)" d="M50 5v6" />
        <Path transform="rotate(120 50 50)" d="M50 5v6" />
        <Path transform="rotate(150 50 50)" d="M50 5v6" />
        <Path transform="rotate(180 50 50)" d="M50 5v6" />
        <Path transform="rotate(210 50 50)" d="M50 5v6" />
        <Path transform="rotate(240 50 50)" d="M50 5v6" />
        <Path transform="rotate(270 50 50)" d="M50 5v6" />
        <Path transform="rotate(300 50 50)" d="M50 5v6" />
        <Path transform="rotate(330 50 50)" d="M50 5v6" />
      </G>
      <Circle cx={50} cy={50} r={33} fill="#ffb832" stroke="none" />
      <Circle cx={49} cy={47} r={31} fill="#ffda62" stroke="none" />
      <G transform="rotate(-10 50 50)" stroke="#533423" strokeWidth={4}>
        <Path d="M38 44v5m23-5v5M43 58q7 9 14 0" />
        <Path stroke="#ff9760" strokeWidth={6} d="M29 54h4m33 0h4" />
      </G>
    </Svg>
  );
}
