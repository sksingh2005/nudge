import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
registerHooks({ resolve: (name, context, next) => {
  if (!name.startsWith('@/')) return next(name, context);
  const file = new URL(`../src/${name.slice(2)}.ts`, import.meta.url);
  return next(existsSync(file) ? file.href : new URL(`../src/${name.slice(2)}/index.ts`, import.meta.url).href, context);
} });
const { POST } = await import('../src/app/api/guide+api.ts');
const { answer, say } = await import('../src/server/sarvam.ts');
const { readContext } = await import('../src/server/read-context.ts');
const { brief, travelAnswer } = await import('../src/companion/brief.ts');
for (const [language, question] of [['hi', 'अब कौन सा बटन दबाऊँ?'], ['mr', 'आता कोणतं बटण दाबू?'], ['en', 'Which button do I tap now?']]) {
  const context = { recipeId: 'bus', variationId: 'plain', language, today: '2026-12-25', screen: 'bus', choices: { date: 1, bus: 'neela' }, lastSaid: { clip: 'bus/bus/welcome/0' } };
  const started = performance.now();
  const response = await POST(new Request('http://local.test/api/guide', {
    method: 'POST', body: JSON.stringify({ context, clip: 'bus/bus/says/neela' }),
  }));
  if (response.status !== 200) throw new Error(`Live guidance ${language} returned ${response.status}`);
  const result = await response.json();
  const ms = Math.round(performance.now() - started);
  const rebuilt = readContext(JSON.stringify({ ...context, lastSaid: { text: result.text, signature: result.signature } }));
  const followUp = travelAnswer(question, rebuilt.attempt, rebuilt.session, language) ?? await answer(question, brief(rebuilt.attempt, rebuilt.session, language), language, [], undefined, undefined, { lastSaid: rebuilt.lastSaid });
  console.log(JSON.stringify({ language, guidanceMs: ms, guidance: result.text, followUp, synthetic: true }));
  if (language === 'hi') {
    mkdirSync('.sarvam-test/responsive', { recursive: true });
    writeFileSync('.sarvam-test/responsive/hi-choice.mp3', await say(result.text, 'hi'));
  }
}
