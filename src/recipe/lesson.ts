import { across } from '@/i18n/localize';
import { cab } from '@/recipe/cab';
import type { Recipe } from '@/recipe/types';

export const tasks = ['maps', 'doctor', 'gas', 'cab', 'bus', 'train', 'shopping', 'food', 'food-upi', 'upi', 'upi-mobile', 'upi-address', 'upi-bank', 'upi-balance', 'recharge', 'electricity', 'unsupported'] as const;

// A word starts after a space or a mark. "प्लेटफॉर्म" is a platform, not a form.
const paperwork = /(?:^|[^\p{L}\p{M}])(?:forms?(?!\p{L})|application(?!\p{L})|फॉर्म|फ़ॉर्म|फार्म|अर्ज़ी|अर्जी|अर्ज(?![\p{L}\p{M}])|आवेदन|ফর্ম|ફોર્મ|ਫਾਰਮ|ଫର୍ମ|ಫಾರ್ಮ್|ಅರ್ಜಿ|ഫോം|படிவ|ఫారం|ఫారమ్)|(?:पर्ची|स्लिप).*भर|\bslip\b|\bbus pass\b|बस (?:का )?पास(?![\p{L}\p{M}])|पास बनव/iu;
const lessonWords = /\b(?:tickets?|recharge|bill|cylinder|doctor|appointment)\b|टिकट|टिकिट|तिकीट|तिकिट|रिचार्ज|रीचार्ज|बिल|सिलेंडर|सिलिंडर|डॉक्टर|अपॉइंटमेंट/iu;

/** A form, a bank slip or a pass has no lesson yet. A bus pass form must not open bus tickets. */
export function isPaperwork(request: string) {
  return paperwork.test(request) && !lessonWords.test(request);
}

// Guard obvious mismatches before launching a lesson. A destination isn't a ticket request.
export function compatibleLesson(request: string, id: string) {
  if (/\b(?:hotel|flight)\b|होटल|हॉटेल|फ्लाइट/iu.test(request)) return false;
  if (/\b(?:leak|leakage|emergency|repair|medicine|prescription)\b|लीक|गळती|दवाई|दवा\s|औषध/iu.test(request)) return false;
  if (id === 'maps') return /\b(?:maps?|directions|distance|location|rasta|raasta)\b|नक्शा|नकाशा|लोकेशन|मैप|मॅप|दूरी|अंतर|रास्ता|मार्ग|வரைபட|வழி|మ్యాప్|దారి|মানচিত্র|ম্যাপ|রাস্তা|ನಕ್ಷೆ|ದಾರಿ|മാപ്പ്|വഴി|નકશો|રસ્તો|ਨਕਸ਼ਾ|ਰਸਤਾ|ରାସ୍ତା|ମ୍ୟାପ୍|ନକ୍ସା|ଦୂରତା/iu.test(request);
  if (/\b(?:gas|lpg|cylinder)\b|गैस|गॅस|सिलिंडर|सिलेंडर|एलपीजी/iu.test(request)) return id === 'gas';
  if (/\b(?:doctor|clinic|checkup|hospital)\b|डॉक्टर|क्लिनिक|दवाखान/iu.test(request)) return id === 'doctor';
  const cabRequest = /\b(?:cab|taxi)\b|कैब|कॅब|टैक्सी|टॅक्सी/iu.test(request);
  if (cabRequest) return id.startsWith('cab-');
  if (id === 'recharge') return /recharge|top[- ]?up|रिचार्ज|रीचार्ज|ரீசார்ஜ்|రీచార్జ్|রিচার্জ|ರೀಚಾರ್ಜ್|റീചാർജ്|રિચાર્જ|ਰੀਚਾਰਜ/iu.test(request);
  return true;
}

// Only these three example prices vary. Never interpolate model text into screens or speech.
export function lessonId(plan: unknown): string | null {
  if (!plan || typeof plan !== 'object' || !('task' in plan) || !tasks.some(id => id === plan.task)) return null;
  if (typeof plan.task !== 'string' || plan.task === 'unsupported') return null;
  if (plan.task !== 'cab') return plan.task;
  if (!('fares' in plan) || !Array.isArray(plan.fares) || plan.fares.length !== 3) return null;
  const [mini, sedan, large] = plan.fares;
  if (!plan.fares.every(Number.isInteger) || mini < 120 || mini >= sedan || sedan > 250 || large <= 250 || large > 450) return null;
  return 'cab-' + plan.fares.join('-');
}

export function generatedCab(id: string): Recipe | undefined {
  if (!/^cab-\d{3}-\d{3}-\d{3}$/.test(id)) return;
  const fares = id.slice(4).split('-').map(Number);
  if (lessonId({ task: 'cab', fares }) !== id) return;
  return {
    ...cab, id, purchase: { total: fares[0], priceField: 'ride' },
    steps: cab.steps.map(step => step.kind !== 'choose' || step.field !== 'ride' ? step : {
      ...step, options: step.options.map((option, i) => {
        const fare = (text: string) => text.replace(/₹\d+/, '₹' + fares[i]);
        return { ...option, priceInr: fares[i], label: across(l => fare(option.label[l])) };
      }),
    }),
  };
}
