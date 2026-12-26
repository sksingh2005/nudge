import type { Line } from '@/recipe/types';

/** Said on a page that is outside any lesson. */
export const welcomes = {
  /** The UPI page, once each time the app is opened. */
  upi: {
    hi: '{name}, यह पैसे भेजने वाला ऐप है। जिसकी बात होगी, उस पर पीला घेरा दिखेगा। | इन नीले बटनों से पैसे भेजना सीखेंगे। | यहाँ से सीखेंगे कि खाते में कितने पैसे हैं। | यहाँ सब अभ्यास है, तो डरना नहीं है। जो सीखना हो, उसे दबाइए।',
    mr: '{name}, हे पैसे पाठवायचं ॲप आहे. ज्याबद्दल बोलू, त्यावर पिवळी चौकट दिसेल. | या निळ्या बटणांनी पैसे पाठवायला शिकूया. | खात्यात किती पैसे आहेत ते इथून बघायला शिकूया. | इथे सगळा सराव आहे, म्हणून घाबरायचं नाही. जे शिकायचं असेल ते दाबा.',
    en: '{name}, this is an app for sending money. A yellow ring shows what we are talking about. | With these blue buttons we’ll learn to send money. | Here we’ll learn to see how much is in the account. | This is all practice, so there’s nothing to fear. Tap what you’d like to learn.',
    points: ['', 'tiles', 'balance', ''],
  },
  upiAgain: {
    hi: 'अब और क्या सीखना है? जो मन हो, वह बटन दबाइए।',
    mr: 'आता आणखी काय शिकायचं? हवं ते बटण दाबा.',
    en: 'What shall we learn next? Tap any button you like.',
  },
} satisfies Record<string, Line>;

export type WelcomeId = keyof typeof welcomes;
