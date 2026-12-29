import { allRecordings, speechSettings } from '@/audio/spoken';
import { travelAnswer } from '@/companion/brief';
import { voiceCommand } from '@/companion/voice-command';
import { recipes } from '@/recipe';
import { readContext } from '@/server/read-context';
import { checked } from '@/server/sarvam';
import { added, allLanguages, catalogs } from './localize';
import { profiles } from './profiles';
import { languages, railStrings, strings } from './strings';

const recordings = allRecordings(Object.values(recipes));
const facts = (line: string) => (line.match(/\{\w+\}|\d+|₹/g) ?? []).sort().join('|');

it('offers each language once', () => {
  expect(languages.map(l => l.code).sort()).toEqual([...allLanguages].sort());
});

it.each(added)('keeps %s captions, names and speech in sync', language => {
  const { script, speaker } = profiles[language];
  const catalog = catalogs[language];
  const wrongScript = (text: string) => [...text.replace(/\{\w+\}/g, '')].some(c => /\p{L}/u.test(c) && !script.test(c));
  expect(Object.entries(catalog).filter(([key, value]) =>
    !value.trim() || wrongScript(value) || facts(key) !== facts(value))).toEqual([]);
  expect([...Object.values(strings[language]), ...Object.values(railStrings[language])].filter(wrongScript)).toEqual([]);
  const lines = recordings.filter(r => r.language === language);
  expect(lines.map(r => r.clip).sort()).toEqual(recordings.filter(r => r.language === 'en').map(r => r.clip).sort());
  expect(lines.filter(r => r.speaker !== speaker || !r.text.trim() || /[{}|]/.test(r.text) || wrongScript(r.text))).toEqual([]);
  expect(speechSettings('', language)).toMatchObject({ speaker, language_code: language === 'or' ? 'od-IN' : language + '-IN' });
  expect(() => checked('This is English.', '', language)).toThrow();
  expect(() => checked('999 ' + profiles[language].tone, '', language)).toThrow();
});

it.each([
  ['or', 'ମୁଁ ଏବେ ବି ତାରିଖ ବଦଳାଇ ପାରିବି କି?', 'ପୁଣି କୁହନ୍ତୁ', 'ରୁହନ୍ତୁ'],
  ['ta', 'தேதியை இன்னும் மாற்ற முடியுமா?', 'மறுபடியும் சொல்லுங்க', 'நிறுத்துங்க'],
  ['te', 'ఇంకా తేదీ మార్చుకోవచ్చా?', 'మళ్లీ చెప్పండి', 'ఆపండి'],
  ['bn', 'তারিখটা এখনও বদলানো যাবে?', 'আবার বলুন', 'থামুন'],
  ['kn', 'ಇನ್ನೂ ದಿನಾಂಕ ಬದಲಿಸಬಹುದಾ?', 'ಇನ್ನೊಮ್ಮೆ ಹೇಳಿ', 'ನಿಲ್ಲಿಸಿ'],
  ['ml', 'ഇനിയും തീയതി മാറ്റാമോ?', 'വീണ്ടും പറയൂ', 'നിർത്തൂ'],
  ['gu', 'હજી તારીખ બદલી શકાય?', 'ફરી કહો', 'રોકો'],
  ['pa', 'ਕੀ ਮੈਂ ਅਜੇ ਵੀ ਤਾਰੀਖ ਬਦਲ ਸਕਦੀ ਹਾਂ?', 'ਫੇਰ ਦੱਸੋ', 'ਰੁਕੋ'],
] as const)('answers a concern on the date screen and respects replay and stop in %s', (language, question, repeat, stop) => {
  const context = readContext(JSON.stringify({
    recipeId: 'bus', variationId: 'plain', language, today: '2026-12-25', screen: 'date', choices: { date: 2 },
  }))!;
  expect(travelAnswer(question, context.attempt, context.session, language)).toEqual(profiles[language].tone);
  expect(travelAnswer(question, context.attempt, { ...context.session, screen: 'seat' }, language)).toBeUndefined();
  expect(voiceCommand(repeat)).toBe('repeat');
  expect(voiceCommand(stop)).toBe('stop');
});
