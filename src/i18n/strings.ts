/** Each language is complete by itself. Never mix two languages in one line. */
const hi = {
  homeTitle: 'आज क्या सीखें?',
  promise: 'यहाँ असली पैसे नहीं लगते। आराम से सीखिए।',
  ticket: 'टिकट बुक करना',
  ticketDetail: 'बस या ट्रेन',
  upi: 'मोबाइल से पैसे भेजना',
  upiDetail: 'दुकान पर यूपीआई से भुगतान',
  food: 'खाना मँगवाना',
  foodDetail: 'घर बैठे ऑर्डर करना',
  askTitle: 'कुछ और सीखना है?',
  askDetail: 'माइक दबाकर बताइए',
  whichTicket: 'कौन-सा टिकट बुक करें?',
  bus: 'बस',
  train: 'ट्रेन',
  busTicket: 'बस का टिकट',
  trainTicket: 'ट्रेन का टिकट',
  practice: 'अभ्यास',
  notReady: 'यह अभ्यास अभी बन रहा है।',
  chooseAnother: 'दूसरा अभ्यास चुनिए',
  changeLanguage: 'भाषा बदलिए',
  close: 'बंद कीजिए',
  back: 'वापस जाइए',
};

export type Strings = typeof hi;

const mr: Strings = {
  homeTitle: 'आज काय शिकूया?',
  promise: 'इथे खरे पैसे लागत नाहीत. निवांत शिका.',
  ticket: 'तिकीट काढणे',
  ticketDetail: 'बस किंवा ट्रेन',
  upi: 'मोबाइलवरून पैसे पाठवणे',
  upiDetail: 'दुकानात यूपीआयने पैसे देणे',
  food: 'जेवण मागवणे',
  foodDetail: 'घरबसल्या ऑर्डर करणे',
  askTitle: 'आणखी काही शिकायचं आहे?',
  askDetail: 'माइक दाबून सांगा',
  whichTicket: 'कोणतं तिकीट काढायचं?',
  bus: 'बस',
  train: 'ट्रेन',
  busTicket: 'बसचं तिकीट',
  trainTicket: 'ट्रेनचं तिकीट',
  practice: 'सराव',
  notReady: 'हा सराव अजून तयार होत आहे.',
  chooseAnother: 'दुसरा सराव निवडा',
  changeLanguage: 'भाषा बदला',
  close: 'बंद करा',
  back: 'मागे जा',
};

const en: Strings = {
  homeTitle: 'What shall we learn today?',
  promise: 'No real money is used here. Take your time.',
  ticket: 'Book a ticket',
  ticketDetail: 'Bus or train',
  upi: 'Send money by phone',
  upiDetail: 'Pay at a shop with UPI',
  food: 'Order food',
  foodDetail: 'Delivered to your home',
  askTitle: 'Want to learn something else?',
  askDetail: 'Tap the mic and tell us',
  whichTicket: 'Which ticket shall we book?',
  bus: 'Bus',
  train: 'Train',
  busTicket: 'Bus ticket',
  trainTicket: 'Train ticket',
  practice: 'Practice',
  notReady: 'This practice is still being built.',
  chooseAnother: 'Choose another practice',
  changeLanguage: 'Change language',
  close: 'Close',
  back: 'Go back',
};

export const strings = { hi, mr, en };

export type Language = keyof typeof strings;

/** Each name is written in its own language, so people can find theirs. */
export const languages: { code: Language; name: string; invite: string }[] = [
  { code: 'hi', name: 'हिन्दी', invite: 'हिन्दी में सीखिए' },
  { code: 'mr', name: 'मराठी', invite: 'मराठीत शिका' },
  { code: 'en', name: 'English', invite: 'Learn in English' },
];
