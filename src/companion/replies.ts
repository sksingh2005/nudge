import { localized } from '@/i18n/localize';
import type { Line } from '@/recipe/types';

/** Prewritten answers. They are recorded in advance, so they work when Sarvam does not. */
export const replies = {
  processing: localized({
    hi: 'थोड़ा वक़्त लग रहा है। ऐप खुला रहने दीजिए, साथ में देख लेते हैं।',
    mr: 'थोडा वेळ लागतोय. अ‍ॅप उघडं राहू द्या, आपण सोबत पाहूया.',
    en: 'Let’s leave the app open for a moment. We’ll wait together.',
  }),
  pending: localized({
    hi: 'अभी बैंक का जवाब आना बाकी है। दोबारा पैसे मत भेजिएगा। चलिए, स्टेटस देखते हैं।',
    mr: 'बँकेचं उत्तर अजून यायचं आहे. पुन्हा पैसे पाठवू नका. चला, स्थिती पाहूया.',
    en: 'We’re still waiting for the bank. Please don’t pay again. Let’s check the status together.',
  }),
  debited: localized({
    hi: 'पैसे कटे हैं, पर पहुँचे नहीं। फिर से नहीं भेजेंगे। पहले देख लेते हैं कि पैसे वापस आए या नहीं।',
    mr: 'पैसे कापले गेले, पण पोहोचले नाहीत. पुन्हा पाठवू नका. आधी पैसे परत आले का ते पाहूया.',
    en: 'The money left the account but didn’t arrive. Let’s check for a refund before doing anything else.',
  }),
  reversed: localized({
    hi: 'देखिए, पैसे वापस आ गए हैं। अब चाहें तो फिर से कोशिश कर सकते हैं।',
    mr: 'पाहा, पैसे परत आले आहेत. आता हवं तर पुन्हा प्रयत्न करूया.',
    en: 'There, the money is back in the account. We can try again when you’re ready.',
  }),
  failed: localized({
    hi: 'पेमेंट नहीं हुआ। पैसे भी नहीं कटे हैं। आराम से फिर कोशिश कर लीजिए।',
    mr: 'पेमेंट झालं नाही. पैसेही कापले नाहीत. सावकाश पुन्हा प्रयत्न करूया.',
    en: 'That didn’t go through. No money left the account. Take your time, we can try again.',
  }),
  matching: localized({
    hi: 'पेमेंट हो गया है। अब बस रसीद मिलाना बाकी है। दोबारा पैसे मत भेजिएगा।',
    mr: 'पेमेंट झालं आहे. आता फक्त पावती तपासायची आहे. पुन्हा पैसे पाठवू नका.',
    en: 'The payment went through. Let’s check the order before we move on. Please don’t pay again.',
  }),
  settled: localized({
    hi: 'हो गया। रसीद पर नाम और रकम एक बार देख लीजिए।',
    mr: 'झालं. पावतीवर नाव आणि रक्कम एकदा पाहून घ्या.',
    en: 'There we go. Have a look at the name and amount on the receipt.',
  }),
  notHeard: localized({
    hi: 'पूरा सुनाई नहीं दिया। एक बार फिर कहेंगे?',
    mr: 'नीट ऐकू आलं नाही. पुन्हा एकदा सांगाल का?',
    en: 'I missed that. Could you say it again?',
  }),
  unclear: localized({
    hi: 'कौन सी बात, ज़रा फिर से बताइएगा?',
    mr: 'कोणती गोष्ट म्हणताय? जरा पुन्हा सांगाल का?',
    en: 'I’m not sure I followed. Which part did you mean?',
  }),
  newTask: localized({
    hi: 'कुछ और सीखना है? ऊपर से बाहर चलें, फिर जो मन हो चुन लीजिए।',
    mr: 'दुसरं काही शिकायचंय? वरून बाहेर पडून तुम्हाला हवं ते निवडा.',
    en: 'We can switch. Close this practice at the top to see what else we can try.',
  }),
  stop: localized({
    hi: 'ठीक है, यहीं रुकते हैं। बाकी फिर कभी।',
    mr: 'ठीक आहे, इथेच थांबूया. बाकी पुन्हा कधीतरी.',
    en: 'Of course. We can leave it here for today.',
  }),
  /** The hint for the screen that shows what a mistake would have led to. */
  whatIf: localized({
    hi: 'ये तो बस अभ्यास था। नीचे से वापस चलें? अभी बदल सकते हैं।',
    mr: 'हा फक्त सराव होता. खाली टॅप करून परत जाऊया? अजून बदलता येईल.',
    en: 'That was just practice. We can go back and change it.',
  }),
  thanks: localized({
    hi: 'अच्छा लगा कि मदद हुई।',
    mr: 'आपलं स्वागत आहे.',
    en: 'You’re welcome.',
  }),
  identity: localized({
    hi: 'मैं नज हूँ, एक एआई। यहाँ आप मेरे साथ अभ्यास कर सकते हैं।',
    mr: 'मी नज, एक एआय आहे. इथे आपण एकत्र सराव करू शकतो.',
    en: 'I’m Nudge, an AI you can practise with.',
  }),
  retry: localized({
    hi: 'अभी बात नहीं हो पाई। जब मन हो, फिर पूछ लीजिए।',
    mr: 'आत्ता बोलता आलं नाही. हवं तेव्हा पुन्हा विचारा.',
    en: 'I couldn’t answer just then. Ask me again whenever you’re ready.',
  }),
  realFraud: localized({
    hi: 'अभ्यास यहीं रोकते हैं। अभी 1930 पर फ़ोन कीजिए, यह साइबर मदद का सरकारी नंबर है। फिर अपने बैंक को भी बताइए।',
    mr: 'सराव इथेच थांबवूया. आत्ताच 1930 वर फोन करा, हा सायबर मदतीचा सरकारी नंबर आहे. मग तुमच्या बँकेलाही सांगा.',
    en: 'Let us stop practising. Call 1930 now, the government helpline for cyber fraud. Then tell your bank too.',
    spoken: localized({
      hi: 'अभ्यास यहीं रोकते हैं। अभी एक, नौ, तीन, शून्य पर फ़ोन कीजिए। यह साइबर मदद का सरकारी नंबर है। फिर अपने बैंक को भी बताइए।',
      mr: 'सराव इथेच थांबवूया. आत्ताच एक, नऊ, तीन, शून्य वर फोन करा. हा सायबर मदतीचा सरकारी नंबर आहे. मग तुमच्या बँकेलाही सांगा.',
      en: 'Let us stop practising. Call one, nine, three, zero now, the government helpline for cyber fraud. Then tell your bank too.',
    }),
  }),
} satisfies Record<string, Line>;

export type ReplyId = keyof typeof replies;
