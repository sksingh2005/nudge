import { safetyRequest } from './fraud';
import { actionsFor, groups, safetyLines, safetyTitle, scenes } from './safety';

const lines = new Map(safetyLines());
const languages = ['hi', 'mr', 'en'] as const;

it('keeps all examples reachable, with unique recording paths', () => {
  expect(scenes).toHaveLength(28);
  expect(new Set(scenes.map(s => s.id)).size).toBe(scenes.length);
  expect(lines.size).toBe(scenes.length * 3 + 3);
  for (const group of Object.keys(groups)) {
    const examples = scenes.filter(scene => scene.group === group);
    expect(examples.length).toBeGreaterThanOrEqual(4);
    expect(new Set(examples.map(scene => actionsFor(scene)[0].stage)).size).toBe(2);
  }
});

it.each(scenes)('$id explains both responses without live contact details', scene => {
  const actions = actionsFor(scene);
  expect(actions.find(a => a.stage === 'safe')?.label).toEqual(scene.safe);
  expect(actions.find(a => a.stage === 'pause')?.label).toEqual(scene.risky);
  for (const l of languages) {
    expect(scene.safe[l]).not.toBe(scene.risky[l]);
    expect(scene.message[l]).not.toMatch(/https?:|www\.|tel:|\d{7}|@/i);
    expect(lines.get('safety/' + scene.id + '/message')?.[l]).toContain(scene.message[l]);
    const options = lines.get('safety/' + scene.id + '/choices')![l];
    const first = options.indexOf(actions[0].label[l]);
    expect(first).toBeGreaterThanOrEqual(0);
    expect(options.indexOf(actions[1].label[l])).toBeGreaterThan(first);
    expect(lines.get('safety/' + scene.id + '/lesson')?.[l]).toBe(scene.lesson[l]);
  }
});

it.each([...Object.values(safetyTitle), 'मला फसवणूक कशी ओळखायची ते शिकायचं आहे', 'Teach me about OTP scams', 'फ्रॉड से कैसे बचें', 'डिजिटल अरेस्ट'])(
  'offers practice for %s', text => expect(safetyRequest(text)).toBe('safety'),
);

it.each(['I was scammed', 'someone stole my money', 'I shared my OTP', 'मेरे साथ फ्रॉड हुआ', 'मैंने पिन बता दिया', 'मला फसवलं', 'माझी फसवणूक झाली'])(
  'prioritises immediate help for %s', text => expect(safetyRequest(text)).toBe('help'),
);

it('leaves ordinary voice requests alone', () => {
  expect(safetyRequest('I want to practise paying for my cab')).toBeNull();
});
