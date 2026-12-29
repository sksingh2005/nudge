// Design tokens from docs/DESIGN.md. Do not use a colour, size, or font outside this file.
import type { TextStyle } from 'react-native';

export const colors = {
  rail: '#28447B',
  bus: '#A52C38',
  cab: '#192329',
  clinic: '#006867',
  gas: '#9A4115',
  food: '#B63717',
  window: '#598FA7',
  waitlist: '#893E10',
  paper: '#FFFEFA',
  tool: '#F2F5EE',
  voice: '#075747',
  voiceHint: '#E0F4EC',
  page: '#F1F5F3',
  card: '#FFFFFF',
  ink: '#17302B',
  muted: '#4A615B',
  line: '#75877F',
  action: '#0B6655',
  actionSoft: '#D5E6E0',
  onAction: '#FFFFFF',
  pay: '#0F56B3',
  paySoft: '#DCE9FA',
  payHill: '#A9C9EE',
  shopRating: '#8C521C',
  shopInk: '#352532',
  shopAction: '#703451',
  shopAccent: '#F2E0E9',
  shopPaper: '#FAF7F3',
  shopRule: '#D9CDD1',
  shopCream: '#F0E4D5',
  shopBlue: '#203961',
  shopRose: '#A95362',
  /** Behind the first letter of a person's name. */
  faces: ['#8A5A4A', '#6A5195', '#2C6E73', '#99485F'],
  companion: '#FFC53D',
  companionSoft: '#FFF0C7',
  scrim: 'rgba(23, 48, 43, 0.35)',
  ripple: 'rgba(23, 48, 43, 0.12)',
  whatIf: '#45489B',
  onWhatIf: '#FFFFFF',
  whatIfSoft: '#E9E9FA',
} as const;

// Surface and lower edge, always paired with a picture and label.
export const lessonColors = {
  sky: ['#DFEDFF', '#BAD5F7'],
  mint: ['#D9F5E9', '#B3E4D2'],
  violet: ['#EEE7FF', '#D8CAFA'],
  peach: ['#FFECD8', '#F6D3AE'],
  coral: ['#FFE5DE', '#F7C9BE'],
  lemon: ['#FFF2BF', '#F2DB89'],
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { control: 10, card: 12, tile: 18, lesson: 21, sheet: 28, full: 9999 } as const;

export const layout = {
  maxWidth: 430,
  wideMaxWidth: 1040,
  touch: 52,
  rowTouch: 72,
  mic: 64,
  lessonArt: 96,
  compactArt: 68,
  sun: 84,
  homeWidth: 680,
  gridMinWidth: 340,
  lessonEdge: 3,
  listScale: 1.3,
  readingScale: 1.2,
  icon: 24,
  pictogram: 32,
  shopThumbnail: 84,
  shortCheckoutHeight: 500,
  pinnedTextScale: 2,
} as const;

// Each weight is its own font file, so set fontFamily and never fontWeight.
export const fonts = {
  regular: 'Mukta_400Regular',
  medium: 'Mukta_500Medium',
  semiBold: 'Mukta_600SemiBold',
  bold: 'Mukta_700Bold',
} as const;

export const type = {
  homeTitle: { fontFamily: fonts.bold, fontSize: 31, lineHeight: 37, color: colors.ink },
  display: { fontFamily: fonts.bold, fontSize: 34, lineHeight: 44, color: colors.ink },
  title: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 34, color: colors.ink },
  caption: { fontFamily: fonts.medium, fontSize: 21, lineHeight: 31, color: colors.ink },
  control: { fontFamily: fonts.semiBold, fontSize: 18, lineHeight: 27, color: colors.ink },
  lead: { fontFamily: fonts.semiBold, fontSize: 21, lineHeight: 30, color: colors.ink },
  body: { fontFamily: fonts.regular, fontSize: 18, lineHeight: 27, color: colors.ink },
  small: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, color: colors.muted },
} as const satisfies Record<string, TextStyle>;

export const payTheme = {
  page: '#FFFFFF', bar: '#F1F4FB', card: '#FFFFFF', line: '#D6DBE2',
  text: '#202124', muted: '#444746', link: '#1B429A', tile: '#D5E2FC',
  selected: '#C5E4FF', success: '#286B36', sky: '#85BBFA', action: '#2754C5',
  faces: ['#507C32', '#AE4621', '#455962', '#735386'],
} as const;
