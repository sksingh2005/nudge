import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { layout } from '@/theme';

/** Side views from the ticket study. The illustrations never carry a label alone. */
export function TravelArt({ rail, size = layout.lessonArt }: { rail: boolean; size?: number }) {
  return (
    <Svg width={size} height={size * 0.55} viewBox="0 0 200 110" aria-hidden strokeLinecap="round">
      <Circle cx={147} cy={31} r={23} fill="#ffca49" />
      <Path fill="white" d="M17 27a8 8 0 0 1 9-8 13 13 0 0 1 25 0q11-2 11 8Z" />
      <Path d="M0 81Q36 42 88 76Q133 40 200 78V91H0Z" fill={rail ? '#efb990' : '#abd6eb'} />
      <Path d="M7 93H193" stroke="#92adac" strokeWidth={4} />
      {rail ? <>
        <Path d="M14 100h175M91 33l17-11-17-9h23" stroke="#6e4651" strokeWidth={3} fill="none" />
        <Rect x={17} y={31} width={154} height={53} rx={9} fill="#c24237" />
        <Rect x={17} y={36} width={147} height={29} rx={4} fill="#ffedca" />
        <Path d="M19 71h112" stroke="#ffb440" strokeWidth={4} />
        <Rect x={122} y={36} width={11} height={42} rx={2} fill="#802d36" />
        <Rect x={135} y={30} width={49} height={57} rx={10} fill="#fa643e" />
        <Rect x={139} y={40} width={41} height={21} rx={5} fill="#17364d" />
        <Path d="M142 43h13l-13 15zm20 0h12l-12 15z" fill="#5488a7" />
        <Path d="M160 41v19" stroke="#ffedca" strokeWidth={3} />
        <Path d="M137 66l22 8 23-8" stroke="#ffdc77" strokeWidth={5} fill="none" />
        <Path d="M139 84h41" stroke="#562f42" strokeWidth={7} />
        <Circle cx={146} cy={74} r={4} fill="#fff9db" />
        <Circle cx={173} cy={74} r={4} fill="#fff9db" />
      </> : <>
        <Path d="M19 46q0-13 15-13h115q17 0 21 13l9 25v14H19Z" fill="#1756a7" />
        <Path d="M19 45q0-14 15-14h115q17 0 21 13l9 25v11H19Z" fill="#418ff3" />
        <Path d="M19 67h159v7H19z" fill="#ffca46" />
        <Rect x={112} y={41} width={18} height={40} rx={3} fill="#173f73" />
        <Path d="M136 42h23q5 0 8 8l5 12h-36z" fill="#193f6b" />
        <Path d="M139 44h15l-15 16zm21 0 3 3-11 13h-6z" fill="#96d7ee" />
        <Rect x={166} y={72} width={13} height={7} rx={3} fill="#fff6c6" />
      </>}
      {Array.from({ length: rail ? 5 : 4 }, (_, i) => (
        <G key={i} x={26 + i * (rail ? 19 : 21)} y={42}>
          <Rect width={rail ? 14 : 17} height={rail ? 17 : 20} rx={3} fill="#183f67" />
          <Path d="M2 2h9l-9 11z" fill="#5087ab" />
        </G>
      ))}
      {(rail ? [35, 49, 112, 126, 152, 166] : [47, 143]).map(x => (
        <G key={x}>
          <Circle cx={x} cy={85} r={rail ? 8 : 13} fill="#17364d" />
          <Circle cx={x} cy={85} r={rail ? 4 : 6} fill="#cfdfeb" />
        </G>
      ))}
    </Svg>
  );
}
