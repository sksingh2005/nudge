// Keep familiar words in the learner's script. Button labels and unknown English
// stay untouched so the server can still reject a reply in the wrong language.
const words = new Map(Object.entries({
  achha: 'अच्छा', accha: 'अच्छा', achcha: 'अच्छा', haan: 'हाँ', okay: 'ओके', ok: 'ओके',
  app: 'ऐप', phone: 'फ़ोन', mobile: 'मोबाइल', screen: 'स्क्रीन', button: 'बटन',
  tap: 'टैप', swipe: 'स्वाइप', scroll: 'स्क्रॉल', check: 'चेक', scan: 'स्कैन',
  ticket: 'टिकट', booking: 'बुकिंग', seat: 'सीट', calendar: 'कैलेंडर', window: 'विंडो',
  menu: 'मेन्यू', cart: 'कार्ट', order: 'ऑर्डर', delivery: 'डिलीवरी', cash: 'कैश',
  total: 'टोटल', bill: 'बिल', payment: 'पेमेंट', balance: 'बैलेंस', recharge: 'रिचार्ज',
  bank: 'बैंक', plan: 'प्लान', number: 'नंबर', code: 'कोड', id: 'आईडी',
  pin: 'पिन', qr: 'क्यूआर', upi: 'यूपीआई', otp: 'ओटीपी',
}));

export function hindiWords(text: string) {
  return text.replace(/\bcash[ -]+on[ -]+delivery\b/gi, 'कैश ऑन डिलीवरी')
    .replace(/[A-Za-z0-9_]+/g, word => words.get(word.toLowerCase()) ?? word);
}
