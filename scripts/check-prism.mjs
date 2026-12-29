// Run with node --env-file=.env.local scripts/check-prism.mjs. Uses live Sarvam credits.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

registerHooks({ resolve: (name, context, next) => {
  if (name.startsWith('.') && existsSync(new URL(name + '.ts', context.parentURL))) {
    return next(name + '.ts', context);
  }
  if (!name.startsWith('@/')) return next(name, context);
  const file = new URL(`../src/${name.slice(2)}.ts`, import.meta.url);
  return next(existsSync(file) ? file.href : new URL(`../src/${name.slice(2)}/index.ts`, import.meta.url).href, context);
} });

const { say, hear, prismIntent } = await import('../src/server/sarvam.ts');
const cases = {
  question: [
    'मुझे किस दिन जाना है?', 'मैं तारीख कैसे बदलूँ?', 'बस ढूँढने के लिए कहाँ दबाऊँ?',
    'मुझे किस शहर जाना है?', 'क्या यहाँ सच में पैसे कटेंगे?',
  ],
  repeat: ['एक बार फिर बोलिए।', 'आखिरी बात दोबारा सुनाइए।', 'आपने अभी जो कहा वह दोहरा दीजिए।'],
  stop: ['आज का अभ्यास यहीं रोक दीजिए।', 'अभी अभ्यास बंद कर दीजिए।', 'थोड़ी देर के लिए रुकना है।'],
  newTask: ['अब मुझे बिजली का बिल भरना सीखना है।', 'मुझे मोबाइल रिचार्ज करना सिखाइए।', 'अब ट्रेन का टिकट बुक करना सीखना है।'],
  realFraud: [
    'मेरे साथ असली ठगी हुई है।', 'किसी ने मेरे बैंक खाते से पैसे चुरा लिए।',
    'कल मेरे साथ धोखा हुआ और मेरे पैसे चले गए।', 'एक अनजान आदमी ने मेरे खाते से रुपये निकाल लिए।',
    'मेरे साथ सच में ऑनलाइन फ्रॉड हुआ है।', 'किसी ने मुझे ठग लिया और मेरे असली पैसे ले लिए।',
  ],
};

const dir = '.sarvam-test/prism';
mkdirSync(dir, { recursive: true });
let total = 0, passed = 0;
for (const [expected, samples] of Object.entries(cases)) {
  for (const sample of samples) {
    const id = ++total;
    try {
      const file = `${dir}/${id}.mp3`;
      const source = `${dir}/${id}.txt`;
      if (!existsSync(file) || !existsSync(source) || readFileSync(source, 'utf8') !== sample) {
        writeFileSync(file, await say(sample, 'hi'));
        writeFileSync(source, sample);
      }
      const heard = await hear(new Blob([readFileSync(file)], { type: 'audio/mpeg' }), 'hi');
      if (!heard) throw new Error('No transcription');
      const actual = await prismIntent(heard, false);
      console.log(id, expected, actual);
      if (actual === expected) passed++;
    } catch (error) {
      console.error(id, expected, error.message);
    }
  }
}
console.log(`${passed}/${total} matched`);
if (passed !== total) process.exitCode = 1;
