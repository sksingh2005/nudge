import { isLanguage } from '@/i18n/localize';
import { safetyTitle } from '@/companion/safety';
import { safetyRequest } from '@/companion/fraud';
import { isTooOften } from '@/server/guard';
import { hear, planLesson } from '@/server/sarvam';

const response = (result: object, status = 200) =>
  Response.json(result, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request: Request) {
  if (Number(request.headers.get('content-length')) > 1_010_000) return response({}, 413);
  if (isTooOften(request)) return response({}, 429);
  const form = await request.formData().catch(() => null) as { get(name: string): unknown } | null;
  const language = form?.get('language');
  if (!isLanguage(language)) return response({}, 400);
  const file = form?.get('audio');
  const confirmed = form?.get('confirmed');
  try {
    if (file instanceof Blob && file.size > 0 && file.size <= 1_000_000) {
      const heard = await hear(file, language, request.signal);
      const intent = safetyRequest(heard);
      if (intent === 'help') return response({ id: 'help' });
      // Offer a fixed topic instead of echoing a potentially sensitive account or code.
      if (intent === 'safety') return response({ heard: safetyTitle[language] });
      return response({ heard: safeRequest(heard) ? heard : null });
    }
    if (typeof confirmed === 'string' && safeRequest(confirmed)) {
      return response({ id: safetyRequest(confirmed) ?? await planLesson(confirmed, request.signal) });
    }
    return response({}, 400);
  } catch {
    return response({}, 502);
  }
}

function safeRequest(text: string) {
  // Saaras writes spoken times such as half past ten as 10:30.
  const checked = text.replace(/(?<!\p{N})(?:[01]?\d|2[0-3]):[0-5]\d(?!\p{N})/gu, ' time ');
  return text.trim().length > 1 && text.length <= 180 &&
    !/[@:/]|(?:\p{N}[\s-]*){4}|\b(?:pin|otp|password)\b|ପିନ୍|ଓଟିପି|ପାସୱାର୍ଡ|पिन|ओटीपी|पासवर्ड|பின் எண்|ஓடிபி|கடவுச்சொல்|పిన్|ఓటీపీ|పాస్‌వర్డ్|পিন|ওটিপি|পাসওয়ার্ড|ಪಿನ್|ಒಟಿಪಿ|ಪಾಸ್‌ವರ್ಡ್|പിൻ നമ്പർ|ഒടിപി|പാസ്‌വേഡ്|પિન|ઓટીપી|પાસવર્ડ|ਪਿੰਨ|ਓਟੀਪੀ|ਪਾਸਵਰਡ/iu.test(checked);
}
