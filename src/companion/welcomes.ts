import { journey } from '@/i18n/journey';
import { localized } from '@/i18n/localize';
import type { Line } from '@/recipe/types';

/** Said on a page that is outside any lesson. */
export const welcomes = {
  tap: journey.tap,
  switch: journey.switch,
  changed: journey.changed,
  returnBus: localized({
    hi: 'पिछली बार आपने बस का टिकट बुक किया था। आज फिर से करें या कुछ नया सीखें?',
    mr: 'मागच्या वेळी तुम्ही बसचं तिकीट काढलं होतं. आज पुन्हा करूया की काही नवीन शिकूया?',
    en: 'Last time you booked a bus ticket. Shall we try again or learn something new?',
  }),
  returnSolo: localized({
    hi: 'पिछली बार आपने खुद किया था। एक बार फिर करें?',
    mr: 'मागच्या वेळी तुम्ही स्वतः केलं होतं. पुन्हा करून पाहूया?',
    en: 'You did this on your own last time. Try again?',
  }),
  returnDone: localized({
    hi: 'पिछली बार आपने यह पूरा किया था। फिर से अभ्यास करें?',
    mr: 'मागच्या वेळी तुम्ही हे पूर्ण केलं होतं. पुन्हा सराव करूया?',
    en: 'You finished this last time. Practise again?',
  }),
  returnTry: localized({
    hi: 'एक बार फिर साथ में करें?',
    mr: 'पुन्हा एकदा सोबत करूया?',
    en: 'Shall we try this together again?',
  }),
  /** The UPI page, once each time the app is opened. */
  upi: localized({
    hi: '{name}, चलिए, पहले देख लेते हैं। | पैसे भेजने के लिए ये नीले बटन हैं। | खाते में कितने पैसे हैं, वो यहाँ दिखेगा। | और यहाँ से रिचार्ज या बिजली का बिल भर सकते हैं। | आज जो मन हो, वही करके देखते हैं।',
    mr: '{name}, आधी बघूया. | पैसे पाठवायला ही निळी बटणं आहेत. | खात्यात किती पैसे आहेत ते इथे पाहता येतं. | इथून रिचार्ज करता येतो किंवा वीज बिल भरता येतं. | आज तुम्हाला हवं ते करून बघूया.',
    en: '{name}, let’s have a look around. | These blue buttons are for sending money. | Here’s where you check your balance. | And here you can top up a phone or pay a bill. | Pick whichever you’d like to try.',
    points: ['', 'tiles', 'balance', 'services', ''],
  }),
  upiAgain: localized({
    hi: 'अब और क्या सीखना है? जो मन हो, वह बटन दबाइए।',
    mr: 'आता आणखी काय शिकायचं? हवं ते बटण दाबा.',
    en: 'What shall we learn next? Tap any button you like.',
  }),
} satisfies Record<string, Line>;

export type WelcomeId = keyof typeof welcomes;

export function returnGreeting(id: string, visit: { independent: boolean; completed: boolean }): WelcomeId {
  if (visit.independent) return 'returnSolo';
  if (!visit.completed) return 'returnTry';
  return id === 'bus' ? 'returnBus' : 'returnDone';
}
