// Synthetic listening samples. Run through test-sarvam.mjs --voice-quality.
import { mkdirSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
registerHooks({ resolve: (name, context, next) => next(
  name.startsWith('@/') ? new URL(`../src/${name.slice(2)}.ts`, import.meta.url).href : name, context,
) });
const { speechSettings } = await import('../src/audio/spoken.ts');
const text = 'चलिए, साथ में देखते हैं। यहाँ अभी आज की तारीख है। हमें शनिवार को जाना है। तारीख पर दबाइए, फिर कैलेंडर में शनिवार ढूँढ लेते हैं।';
mkdirSync('.sarvam-test/voice-quality', { recursive: true });
for (const [label, speaker] of [['A-roopa', 'roopa_hi_companion'], ['B-aparna', 'aparna_hi_customer']]) {
  const response = await fetch('https://api.sarvam.ai/text-to-speech', {
    method: 'POST',
    headers: { 'api-subscription-key': process.env.SARVAM_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, ...speechSettings(text, 'hi'), speaker }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`Voice comparison returned ${response.status}`);
  const { audios } = await response.json();
  writeFileSync(`.sarvam-test/voice-quality/${label}.mp3`, Buffer.from(audios[0], 'base64'));
  console.log(`Prepared ${label}. Human listening approval is still needed.`);
}
