import type { Line } from '@/recipe/types';

/** Said on a page that is outside any lesson. */
export const welcomes = {
  /** The UPI page, once each time the app is opened. */
  upi: {
    hi: '{name}, चलिए, पहले देख लेते हैं। यहाँ असली पैसे नहीं जाएँगे। | पैसे भेजने के लिए ये नीले बटन हैं। | खाते में कितने पैसे हैं, वो यहाँ दिखेगा। | और यहाँ से रिचार्ज या बिजली का बिल भर सकते हैं। | आज जो मन हो, वही करके देखते हैं।',
    mr: '{name}, आधी बघूया. इथे खरे पैसे जात नाहीत. | पैसे पाठवायला ही निळी बटणं आहेत. | खात्यात किती पैसे आहेत ते इथे पाहता येतं. | इथून रिचार्ज करता येतो किंवा वीज बिल भरता येतं. | आज तुम्हाला हवं ते करून बघूया.',
    en: '{name}, let’s have a look around. No real money moves here. | These blue buttons are for sending money. | Here’s where you check your balance. | And here you can top up a phone or pay a bill. | Pick whichever you’d like to try.',
    points: ['', 'tiles', 'balance', 'services', ''],
  },
  upiAgain: {
    hi: 'अब और क्या सीखना है? जो मन हो, वह बटन दबाइए।',
    mr: 'आता आणखी काय शिकायचं? हवं ते बटण दाबा.',
    en: 'What shall we learn next? Tap any button you like.',
  },
} satisfies Record<string, Line>;

export type WelcomeId = keyof typeof welcomes;
