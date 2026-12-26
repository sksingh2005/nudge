import type { Line } from '@/recipe/types';

/** Prewritten answers. They are recorded in advance, so they work when Sarvam does not. */
export const replies = {
  notHeard: {
    hi: 'ठीक से सुनाई नहीं दिया। माइक दबाकर एक बार और बोलिए।',
    mr: 'नीट ऐकू आलं नाही. माइक दाबून पुन्हा एकदा बोला.',
    en: 'I could not hear that clearly. Tap the mic and say it once more.',
  },
  unclear: {
    hi: 'आप क्या पूछना चाहते हैं? माइक दबाकर एक बार और बताइए।',
    mr: 'तुम्हाला काय विचारायचं आहे? माइक दाबून पुन्हा एकदा सांगा.',
    en: 'What would you like to ask? Tap the mic and tell me once more.',
  },
  newTask: {
    hi: 'वह सीखना यहाँ अभी नहीं बना है। चलिए, पहले यह अभ्यास पूरा करते हैं।',
    mr: 'ते शिकणं इथे अजून तयार नाही. चला, आधी हा सराव पूर्ण करूया.',
    en: 'That practice is not ready here yet. Let us finish this one first.',
  },
  stop: {
    hi: 'ठीक है, आज के लिए इतना ही। बंद करने के लिए ऊपर कोने में दबाइए।',
    mr: 'ठीक आहे, आजसाठी एवढंच. बंद करण्यासाठी वर कोपऱ्यात दाबा.',
    en: 'All right, that is enough for today. To close, tap the corner at the top.',
  },
  /** The hint for the screen that shows what a mistake would have led to. */
  whatIf: {
    hi: 'घबराइए मत, यह सच में नहीं हुआ। नीचे वाला बटन दबाइए, फिर इसे ठीक करेंगे।',
    mr: 'काळजी करू नका, हे खरंच झालं नाही. खालचं बटण दाबा, मग हे नीट करूया.',
    en: 'Do not worry, this did not really happen. Tap the button at the bottom, and we will put it right.',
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
