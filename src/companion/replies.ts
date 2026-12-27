import type { Line } from '@/recipe/types';

/** Prewritten answers. They are recorded in advance, so they work when Sarvam does not. */
export const replies = {
  notHeard: {
    hi: 'पूरा सुनाई नहीं दिया। एक बार फिर कहेंगे?',
    mr: 'नीट ऐकू आलं नाही. पुन्हा एकदा सांगाल का?',
    en: 'I missed that. Could you say it again?',
  },
  unclear: {
    hi: 'कौन सी बात, ज़रा फिर से बताइएगा?',
    mr: 'कोणती गोष्ट म्हणताय? जरा पुन्हा सांगाल का?',
    en: 'I’m not sure I followed. Which part did you mean?',
  },
  newTask: {
    hi: 'कुछ और सीखना है? ऊपर से बाहर चलें, फिर जो मन हो चुन लीजिए।',
    mr: 'दुसरं काही शिकायचंय? वरून बाहेर पडून तुम्हाला हवं ते निवडा.',
    en: 'We can switch. Close this practice at the top to see what else we can try.',
  },
  stop: {
    hi: 'ठीक है, यहीं रुकते हैं। बाकी फिर कभी।',
    mr: 'ठीक आहे, इथेच थांबूया. बाकी पुन्हा कधीतरी.',
    en: 'Of course. We can leave it here for today.',
  },
  /** The hint for the screen that shows what a mistake would have led to. */
  whatIf: {
    hi: 'ये तो बस अभ्यास था। नीचे से वापस चलें? अभी बदल सकते हैं।',
    mr: 'हा फक्त सराव होता. खाली टॅप करून परत जाऊया? अजून बदलता येईल.',
    en: 'That was just practice. We can go back and change it.',
  },
  thanks: {
    hi: 'अच्छा लगा कि मदद हुई।',
    mr: 'आपलं स्वागत आहे.',
    en: 'You’re welcome.',
  },
  identity: {
    hi: 'मैं नज हूँ, एक एआई। यहाँ आप मेरे साथ अभ्यास कर सकते हैं।',
    mr: 'मी नज, एक एआय आहे. इथे आपण एकत्र सराव करू शकतो.',
    en: 'I’m Nudge, an AI you can practise with.',
  },
  retry: {
    hi: 'अभी बात नहीं हो पाई। जब मन हो, फिर पूछ लीजिए।',
    mr: 'आत्ता बोलता आलं नाही. हवं तेव्हा पुन्हा विचारा.',
    en: 'I couldn’t answer just then. Ask me again whenever you’re ready.',
  },
  realFraud: {
    hi: 'अभ्यास यहीं रोकते हैं। अभी 1930 पर फ़ोन कीजिए, यह साइबर मदद का सरकारी नंबर है। फिर अपने बैंक को भी बताइए।',
    mr: 'सराव इथेच थांबवूया. आत्ताच 1930 वर फोन करा, हा सायबर मदतीचा सरकारी नंबर आहे. मग तुमच्या बँकेलाही सांगा.',
    en: 'Let us stop practising. Call 1930 now, the government helpline for cyber fraud. Then tell your bank too.',
    spoken: {
      hi: 'अभ्यास यहीं रोकते हैं। अभी एक, नौ, तीन, शून्य पर फ़ोन कीजिए। यह साइबर मदद का सरकारी नंबर है। फिर अपने बैंक को भी बताइए।',
      mr: 'सराव इथेच थांबवूया. आत्ताच एक, नऊ, तीन, शून्य वर फोन करा. हा सायबर मदतीचा सरकारी नंबर आहे. मग तुमच्या बँकेलाही सांगा.',
      en: 'Let us stop practising. Call one, nine, three, zero now, the government helpline for cyber fraud. Then tell your bank too.',
    },
  },
} satisfies Record<string, Line>;

export type ReplyId = keyof typeof replies;
