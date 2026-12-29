import { allLanguages } from '@/i18n/localize';
import { Activities } from './activities';
import { findRecipe } from '@/recipe';
import { strings } from '@/i18n/strings';

const { renderToStaticMarkup } = require('react-dom/server');

jest.mock('react-native', () => ({ View: 'div', StyleSheet: { create: (styles: object) => styles } }));
jest.mock('@/components/app-text', () => ({ AppText: ({ children }: { children: string }) => <h2>{children}</h2> }));
jest.mock('@/components/task-row', () => ({
  TaskRow: ({ href, title }: { href: string; title: string }) => <a href={href}>{title}</a>,
}));
jest.mock('./return-visit', () => ({ ProgressSettings: () => null, SavedCab: () => null }));

it.each(allLanguages)('keeps Home short and every activity accessible in %s', language => {
  function links(all: boolean) {
    const html: string = renderToStaticMarkup(<Activities all={all} language={language} />);
    return new Map(Array.from(html.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g), match => [match[1], match[2]]));
  }
  expect([...links(false).keys()]).toEqual(['/ticket', '/upi', '/safety']);
  const practice = links(true);
  expect(practice.get('/practice/bus')).toBe(strings[language].busTicket);
  expect(practice.get('/practice/train')).toBe(strings[language].trainTicket);
  expect(practice.has('/upi')).toBe(true);
  expect(practice.has('/safety')).toBe(true);
  for (const id of ['bus', 'train', 'maps', 'cab', 'recharge', 'electricity', 'shopping', 'food', 'food-upi', 'doctor', 'gas']) {
    expect(practice.has('/practice/' + id)).toBe(true);
    expect(findRecipe(id)).toBeDefined();
  }
});
