import { allLanguages } from '@/i18n/localize';

import { journey } from '@/i18n/journey';
import { words } from '@/recipe/pay-home';

import { HomeSection } from './index';

const { renderToStaticMarkup } = require('react-dom/server');
let mockLanguage = 'hi';
jest.mock('@/home-route', () => ({ isWeb: false }));
jest.mock('expo-router', () => ({ useRouter: () => ({}), Redirect: 'aside', Stack: { Screen: ({ options }: { options: { title: string } }) => <h1>{options.title}</h1> } }));
jest.mock('expo-router/head', () => () => null);
jest.mock('expo-symbols', () => ({ SymbolView: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 44, left: 0, right: 0, bottom: 20 }) }));
jest.mock('react-native', () => {
  const Box = ({ children }: React.PropsWithChildren) => <div>{children}</div>;
  return { View: Box, ScrollView: Box, StyleSheet: {create: (s: object) => s}, useWindowDimensions: () => ({width:320,fontScale:1.5}) };
});
jest.mock('@/learner', () => ({useName: () => 'none', useSavedName: () => 'none'}));
jest.mock('@/text-size', () => ({useLargeText: () => true}));
jest.mock('@/i18n/language', () => ({useLanguage: () => mockLanguage, useStrings: () => jest.requireActual('@/i18n/strings').strings[mockLanguage]}));
jest.mock('@/audio/use-welcome', () => ({usePrepareWelcome: () => {}, useWelcome: () => ({beat:{text:'tap'}})}));
jest.mock('@/companion/memory', () => ({useMemory: () => ({progress:{}})}));
jest.mock('@/components/press', () => ({Press: ({ children }: React.PropsWithChildren) => <button>{children}</button>}));
jest.mock('@/components/press-link', () => ({PressLink: ({ children }: React.PropsWithChildren) => <a>{children}</a>}));
jest.mock('@/components/app-text', () => ({AppText: ({ children }: React.PropsWithChildren) => <span>{children}</span>}));
jest.mock('@/components/lesson-art', () => ({}));
jest.mock('@/components/art', () => ({Art: () => null}));
jest.mock('@/components/mark', () => ({Mark: () => null}));
jest.mock('@/screens/practice/say-again', () => ({SayAgain: () => null}));
jest.mock('@/screens/welcome', () => ({}));
jest.mock('./return-visit', () => ({ProgressSettings: () => null, SavedCab: () => null}));
jest.mock('./voice-lesson', () => ({VoiceLesson: () => null}));

it.each(allLanguages)('uses one native title and no Home toolbar in %s', l => {
  mockLanguage = l;
  const titles = {path: journey.path[l], basics: journey.basics[l], all: words('सभी अभ्यास', 'सर्व सराव', 'All lessons')[l]};
  for (const section of ['path','all','basics'] as const) {
    const html: string = renderToStaticMarkup(<HomeSection section={section} />);
    expect(html).toContain('<h1>'+titles[section]+'</h1>');
    expect(html).not.toContain('<span>'+titles[section]+'</span>');
    expect(html).not.toMatch(/Nudge|A−|←/);
  }
});
