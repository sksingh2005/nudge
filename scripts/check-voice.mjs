// Small live check using synthetic questions only. No key, recordings or transcript in logs.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

registerHooks({ resolve: (name, context, next) => {
  if (!name.startsWith('@/')) return next(name, context);
  const file = new URL(`../src/${name.slice(2)}.ts`, import.meta.url);
  return next(existsSync(file) ? file.href : new URL(`../src/${name.slice(2)}/index.ts`, import.meta.url).href, context);
} });

const { answer, hear, streamSpeech } = await import('../src/server/sarvam.ts');
const { readContext } = await import('../src/server/read-context.ts');
const { brief, isFalseComfort } = await import('../src/companion/brief.ts');
const { sign } = await import('../src/server/guard.ts');

const cases = [
  { language: 'hi', first: 'गलत दब गया तो पैसे कटेंगे क्या?', next: 'फिर तारीख कहाँ से बदलूँ?' },
  { language: 'mr', first: 'चुकून दाबलं तर पैसे जातील का?', next: 'मग तारीख कुठून बदलू?' },
  { language: 'en', first: 'Will I lose money if I tap the wrong date?', next: 'Where do I change it then?' },
];
mkdirSync('.sarvam-test/voice-flow', { recursive: true });

for (const { language, first, next } of cases) {
  try {
    const context = readContext(JSON.stringify({
      recipeId: 'bus', variationId: 'plain', language, today: '2026-12-26', screen: 'date', choices: { date: 0 },
    }));
    const facts = brief(context.attempt, context.session, language);
    const started = performance.now();
    const initial = await answer(first, facts, language);
    const history = [{ heard: first, text: initial, signature: sign(initial, language) }];
    const text = await answer(next, facts, language, history);
    if (isFalseComfort(text, facts)) throw new Error('Answer disagreed with practice facts');
    const afterAnswer = performance.now();
    const stream = await streamSpeech(text, language, new AbortController().signal);
    const reader = stream.getReader();
    const chunks = [];
    let firstBytes;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      firstBytes ??= performance.now();
      chunks.push(value);
    }
    const audio = Buffer.concat(chunks);
    if (!audio.length) throw new Error('No audio');
    writeFileSync(`.sarvam-test/voice-flow/${language}.mp3`, audio);
    const recognized = await hear(new Blob([audio], { type: 'audio/mpeg' }), language);
    if (!recognized) throw new Error('Synthetic answer was not recognized');
    console.log(JSON.stringify({
      language, status: 'pass', twoAnswersMs: Math.round(afterAnswer - started),
      ttsFirstBytesMs: Math.round(firstBytes - afterAnswer), audioBytes: audio.length,
      note: 'Synthetic round-trip only; not device playback latency or a human naturalness test',
    }));
  } catch (error) {
    console.log(JSON.stringify({ language, status: 'fail', error: error.message }));
    process.exitCode = 1;
    // Stop before more paid requests if the key, credit or model configuration is wrong.
    break;
  }
}
