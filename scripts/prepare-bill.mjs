import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';

const key = process.env.SARVAM_API_KEY;
if (!key) throw Error('Missing SARVAM_API_KEY');
async function request(path, body) {
  const res = await fetch('https://api.sarvam.ai' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'api-subscription-key': key, ...(typeof body === 'string' && { 'Content-Type': 'application/json' }) },
    body, signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw Error(path + ' ' + res.status + ' ' + (await res.text()).slice(0,300));
  return res.json();
}

async function extractBill() {
  const form = new FormData();
  form.append('file', new Blob([await readFile(new URL('./sample-bill.png', import.meta.url))], { type: 'image/png' }), 'sample-bill.png');
  const properties = Object.fromEntries(['provider','consumer_number','billing_month','amount_due','due_date'].map(field =>
    [field, { type: ['consumer_number','amount_due'].includes(field) ? 'number' : 'string', description: field.replaceAll('_',' ') }]));
  form.append('schema', JSON.stringify({ type:'object', properties }));
  form.append('language', 'en-IN');
  form.append('output_format', 'json');
  const base = '/doc-ai/v1/job/';
  const { job_id } = await request(base + 'extract', form);
  for (let i = 0; i < 30; i++) {
    await wait(2000);
    const { status } = await request(base + job_id + '/status');
    if (status === 'completed') return (await request(base + job_id + '/results')).result;
    if (!['pending','queued','processing','in_progress','running'].includes(status)) throw Error(status);
  }
  throw Error('Extraction timed out');
}

async function translate(input, language) {
  const { translated_text } = await request('/translate', JSON.stringify({
    input, source_language_code: 'en-IN', target_language_code: language + '-IN', model: 'sarvam-translate:v1', mode: 'formal',
  }));
  return translated_text;
}
const bill = await extractBill();
// Keep the printed bill in sync with the lesson and the recorded explanations.
if (bill?.provider !== 'Kiran Power' || bill.consumer_number !== 81 || bill.amount_due !== 640 ||
    bill.billing_month !== 'December' || bill.due_date !== '31 December') {
  throw Error('Check the sample bill against the lesson before updating it.');
}
const labels = {};
for (const en of ['Consumer number', 'Amount due', 'Due date']) {
  const [hi, mr] = await Promise.all(['hi', 'mr'].map(language => translate(en, language)));
  if (![hi, mr].every(value => typeof value === 'string' && value.trim())) throw Error('Missing bill label');
  labels[en] = { hi, mr, en };
}
await writeFile(new URL('../src/recipe/sample-bill.ts', import.meta.url),
  '// Generated from the fictional sample bill by scripts/prepare-bill.mjs.\nexport const { bill, labels } = ' +
  JSON.stringify({ bill, labels }, null, 2) + ' as const;\n');
