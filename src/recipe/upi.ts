import { localized } from '@/i18n/localize';
import { payHome, payName as appName } from '@/recipe/pay-home';
import type { Recipe, Rule, Step } from '@/recipe/types';

/** The practice PIN. It is printed above the keypad, and it never leaves the PIN screen. */
export const PRACTICE_PIN = '1234';

const shop = localized({ hi: 'शर्मा किराना स्टोर', mr: 'शर्मा किराणा स्टोअर', en: 'Sharma Kirana Store' });

/** A payment asked for by a stranger. It says "refund", and a PIN would send the money away. */
const requestRule: Rule = {
  mistakeId: 'pin-to-receive',
  field: 'request',
  lines: {
    first: localized({
      hi: 'यहाँ थोड़ा रुकते हैं। यह बात सबके काम की है। | पैसे पाने के लिए PIN कभी नहीं डालना पड़ता। इस अनुरोध में PIN डालने से पैसे हमारे खाते से जाएँगे। | पीले घेरे में देखिए, मना कीजिए लिखा है। वही दबाइए।',
      mr: 'इथे थोडं थांबूया. ही गोष्ट सगळ्यांच्या कामाची आहे. | पैसे मिळवण्यासाठी PIN कधीच टाकावा लागत नाही. या विनंतीत PIN टाकला तर पैसे आपल्या खात्यातून जातील. | पिवळ्या चौकटीत बघा, नकार द्या लिहिलं आहे. तेच दाबा.',
      en: 'Let us stop here for a moment. This is something everyone should know. | You never enter a PIN to receive money. Here it would send money out of your account. | Look in the yellow ring. It says Decline. Tap that.',
    }),
    again: localized({
      hi: 'ऐसा संदेश देखकर कोई भी सोच में पड़ सकता है। वे चाहते ही हैं कि हम जल्दी करें। | बस इतना याद रखिए, पैसे आने हों तो PIN नहीं लगता। मना कीजिए दबाइए।',
      mr: 'असा मेसेज बघून कोणीही गोंधळू शकतं. आपण घाई करावी हेच त्यांना हवं असतं. | फक्त एवढं लक्षात ठेवा, पैसे येणार असतील तर PIN लागत नाही. नकार द्या दाबा.',
      en: 'Anyone could be confused by a message like this. They want us to hurry. | Just remember this: money coming in never needs a PIN. Tap Decline.',
    }),
    selfCorrected: localized({
      hi: 'आपने खुद रुककर मना कर दिया। यही सबसे अच्छा बचाव है।',
      mr: 'तुम्ही स्वतः थांबून नकार दिलात. हाच सगळ्यात चांगला बचाव आहे.',
      en: 'You stopped and declined it yourself. That is the best protection.',
    }),
    review: localized({
      hi: '{name}, यहाँ ऊपर देखिए, लिखा है कि पैसे भेजे जा रहे हैं, मिल नहीं रहे। | PIN मत डालिए। ऊपर वाले तीर से वापस चलिए।',
      mr: '{name}, इथे वर बघा, पैसे पाठवले जात आहेत असं लिहिलं आहे, मिळत नाहीयेत. | PIN टाकू नका. वरच्या बाणाने मागे जाऊया.',
      en: '{name}, look at the top. It says that money is being sent, not received. | Do not enter the PIN. Go back with the arrow at the top.',
    }),
    consequence: localized({
      hi: '{name}, घबराइए मत, यह सच में नहीं हुआ। | पर असली ऐप में दो हज़ार रुपये हमारे खाते से चले जाते। रिफ़ंड का नाम लेकर ऐसे ही ठगते हैं। | याद रखिए, पैसे पाने के लिए PIN कभी नहीं लगता। चलिए, वापस चलकर मना करते हैं।',
      mr: '{name}, घाबरू नका, हे खरंच झालं नाही. | पण खऱ्या ॲपमध्ये दोन हजार रुपये आपल्या खात्यातून गेले असते. रिफंडचं नाव घेऊन असंच फसवतात. | लक्षात ठेवा, पैसे मिळवण्यासाठी PIN कधीच लागत नाही. चला, मागे जाऊन नकार देऊया.',
      en: "{name}, don't worry, this did not really happen. | But in a real app, two thousand rupees would have left our account. This is how people cheat, by calling it a refund. | Remember, you never need a PIN to receive money. Come, let's go back and decline it.",
    }),
    finishRight: localized({
      hi: '{name}, आपने मना कर दिया, और एक रुपया भी नहीं गया! | याद रखिए, पैसे पाने के लिए PIN कभी नहीं लगता। | कोई फ़ोन करके जल्दी करने को कहे, तब भी फ़ोन रखिए और घर में किसी से पूछ लीजिए।',
      mr: '{name}, तुम्ही नकार दिलात, आणि एक रुपयाही गेला नाही! | लक्षात ठेवा, पैसे मिळवण्यासाठी PIN कधीच लागत नाही. | कोणी फोन करून घाई करायला सांगितलं, तरी फोन ठेवा आणि घरात कोणाला तरी विचारा.',
      en: '{name}, you declined it, and not one rupee was lost! | Remember, you never need a PIN to receive money. | If someone calls and tells you to hurry, put the phone down and ask someone at home.',
      points: ['details', '', ''],
    }),
    finishFixed: localized({
      hi: '{name}, अब ठीक है। आपने मना कर दिया, और पैसे बच गए! | ऐसे संदेश सच्चे जैसे ही लगते हैं। इसलिए एक बात पक्की रखिए। | पैसे पाने के लिए PIN कभी नहीं लगता।',
      mr: '{name}, आता ठीक आहे. तुम्ही नकार दिलात, आणि पैसे वाचले! | असे मेसेज खरेच वाटतात. म्हणून एक गोष्ट पक्की ठेवा. | पैसे मिळवण्यासाठी PIN कधीच लागत नाही.',
      en: '{name}, that is right now. You declined it, and the money is safe! | Messages like this look real. So keep one thing in mind. | You never need a PIN to receive money.',
    }),
  },
  whatIf: localized({
    hi: 'रिफ़ंड नहीं आता। उल्टा, हमारे खाते से {total} चले जाते।',
    mr: 'रिफंड आला नसता. उलट, आपल्या खात्यातून {total} गेले असते.',
    en: 'No refund would have come. Instead, {total} would have left our account.',
  }),
};

const requestSteps: Step[] = [
  {
    id: 'notice',
    kind: 'request',
    field: 'request',
    amountInr: 2000,
    title: appName,
    from: localized({ hi: 'रिफ़ंड विभाग', mr: 'रिफंड विभाग', en: 'Refund Department' }),
    message: localized({
      hi: 'आपका ₹2,000 का रिफ़ंड आया है। पाने के लिए PIN डालिए। सिर्फ़ 10 मिनट बाकी।',
      mr: 'तुमचा ₹2,000 चा रिफंड आला आहे. मिळवण्यासाठी PIN टाका. फक्त 10 मिनिटं बाकी.',
      en: 'Your refund of ₹2,000 is here. Enter your PIN to receive it. Only 10 minutes left.',
    }),
    accept: localized({ hi: 'PIN डालिए', mr: 'PIN टाका', en: 'Enter PIN' }),
    decline: localized({ hi: 'मना कीजिए', mr: 'नकार द्या', en: 'Decline' }),
    guidance: {
      welcome: [localized({
        hi: '{name}, देखिए, फ़ोन पर एक संदेश आया है। कोई कह रहा है कि आपके पैसे आए हैं। | पर हमें तो किसी से पैसे नहीं लेने थे। | आराम से पूरा पढ़िए, फिर नीचे के दो बटन में से एक चुनिए। कोई जल्दी नहीं है।',
        mr: '{name}, बघा, फोनवर एक मेसेज आला आहे. कोणीतरी म्हणतंय की तुमचे पैसे आले आहेत. | पण आपल्याला तर कोणाकडून पैसे घ्यायचे नव्हते. | सावकाश पूर्ण वाचा, मग खालच्या दोन बटणांपैकी एक निवडा. काही घाई नाही.',
        en: '{name}, look, a message has come. Someone says there is money for you. | But nobody owed us any money. | Read it all slowly, then choose one of the two buttons below. There is no hurry.',
        points: ['message', '', 'choices'],
      }), localized({
        hi: 'वही संदेश फिर से है। | सोचिए, पैसे आने वाले हों, तो क्या PIN लगता है?',
        mr: 'तोच मेसेज पुन्हा आहे. | विचार करा, पैसे येणार असतील, तर PIN लागतो का?',
        en: 'It is the same message again. | Think about it: if money is coming to us, do we need a PIN?',
        points: ['message', ''],
      })],
      stuck: [localized({
        hi: 'संदेश में जल्दी करने को लिखा है, पर हमें कोई जल्दी नहीं। | सोचिए, क्या हम किसी रिफ़ंड का इंतज़ार कर रहे थे?',
        mr: 'मेसेजमध्ये घाई करायला सांगितलं आहे, पण आपल्याला काही घाई नाही. | विचार करा, आपण कुठल्या रिफंडची वाट बघत होतो का?',
        en: 'The message tells us to hurry, but we are in no hurry. | Think: were we waiting for any refund?',
        points: ['message', ''],
      })],
      show: [localized({
        hi: 'जिस पैसे का हमें पता ही नहीं, उसे मना करना ही ठीक है। | पीले घेरे में मना कीजिए लिखा है। वही दबाइए।',
        mr: 'ज्या पैशांबद्दल आपल्याला माहीतच नाही, त्याला नकार देणंच बरं. | पिवळ्या चौकटीत नकार द्या लिहिलं आहे. तेच दाबा.',
        en: 'If we know nothing about the money, it is best to decline. | The yellow ring shows Decline. Tap that.',
      })],
    },
    hint: localized({
      hi: 'पैसे पाने के लिए PIN कभी नहीं लगता। नीचे मना कीजिए दबाइए।',
      mr: 'पैसे मिळवण्यासाठी PIN कधीच लागत नाही. खाली नकार द्या दाबा.',
      en: 'You never need a PIN to receive money. Tap Decline below.',
      points: ['decline'],
    }),
  },
  {
    id: 'notice-pin',
    kind: 'pin',
    title: localized({ hi: 'UPI PIN डालिए', mr: 'UPI PIN टाका', en: 'Enter UPI PIN' }),
    hint: localized({
      hi: 'यहाँ PIN मत डालिए। ऊपर वाले तीर से वापस जाइए।',
      mr: 'इथे PIN टाकू नका. वरच्या बाणाने मागे जा.',
      en: 'Do not enter the PIN here. Go back with the arrow at the top.',
    }),
    says: {
      wrongPin: localized({
        hi: 'यह PIN नहीं लगा, और अच्छा ही हुआ। | यहाँ PIN डालना ही नहीं है। ऊपर वाले तीर से वापस चलिए।',
        mr: 'हा PIN लागला नाही, आणि बरंच झालं. | इथे PIN टाकायचाच नाही. वरच्या बाणाने मागे जाऊया.',
        en: 'That PIN did not work, and that is a good thing. | We should not enter a PIN here at all. Go back with the arrow at the top.',
      }),
    },
  },
  {
    id: 'safe',
    kind: 'receipt',
    title: localized({ hi: 'अनुरोध मना कर दिया', mr: 'विनंती नाकारली', en: 'Request declined' }),
    hint: localized({
      hi: 'आपने मना कर दिया, पैसे सुरक्षित हैं। चाहें तो नीचे से एक बार और अभ्यास कीजिए।',
      mr: 'तुम्ही नकार दिलात, पैसे सुरक्षित आहेत. हवं तर खालून आणखी एकदा सराव करा.',
      en: 'You declined it and the money is safe. You can practise once more from the button below.',
    }),
  },
];

/** Paying a shop by scanning its code. The app, the shop and the bank are invented. */
export const upi: Recipe = {
  id: 'upi',
  appName,
  picture: 'upi',
  // Who pays whom.
  route: { from: localized({ hi: 'आपका खाता', mr: 'तुमचं खातं', en: 'Your account' }), to: shop },
  goal: {
    wants: { amount: 250 },
    short: localized({
      hi: 'शर्मा किराना को {amount} देने हैं',
      mr: 'शर्मा किराणाला {amount} द्यायचे आहेत',
      en: 'Pay {amount} to Sharma Kirana',
    }),
    line: localized({
      hi: 'हमें शर्मा किराना स्टोर को ढाई सौ रुपये देने हैं।',
      mr: 'आपल्याला शर्मा किराणा स्टोअरला अडीचशे रुपये द्यायचे आहेत.',
      en: 'We need to pay two hundred and fifty rupees to Sharma Kirana Store.',
    }),
    facts: [
      { label: localized({ hi: 'किसको', mr: 'कोणाला', en: 'Who' }), value: shop },
      { label: localized({ hi: 'कितने', mr: 'किती', en: 'How much' }), value: localized({ hi: '{amount}', mr: '{amount}', en: '{amount}' }) },
      {
        label: localized({ hi: 'किसलिए', mr: 'कशासाठी', en: 'What for' }),
        value: localized({ hi: 'घर का राशन', mr: 'घरचं किराणा सामान', en: 'Groceries for home' }),
      },
    ],
  },
  steps: [
    payHome('scan'),
    {
      id: 'scan',
      kind: 'scan',
      title: localized({ hi: 'दुकान का QR', mr: 'दुकानाचा QR', en: 'The shop’s QR' }),
      point: localized({ hi: 'कैमरा QR पर लाइए', mr: 'कॅमेरा QR वर आणा', en: 'Point at the QR' }),
      guidance: {
        welcome: [localized({
          hi: 'सामने दुकान का क्यूआर कोड है। | स्कैन करने के लिए फ़ोन उसके सामने रखिए, फ़ोटो नहीं खींचनी पड़ती। | यहाँ अभ्यास के लिए नीचे वाला बटन दबाइए।',
          mr: 'आता कॅमेरा उघडला आहे. समोर दुकानाचा QR लावला आहे. | खऱ्या दुकानात फोन फक्त त्याच्यासमोर धरायचा असतो. फोटो काढावा लागत नाही. | इथे खालचं बटण दाबा, कॅमेरा आपोआप QR वाचेल.',
          en: "The camera is open now. The shop's QR is in front of us. | In a real shop you just hold the phone in front of it. You don't take a photo. | Here, tap the button below, and the camera will read it by itself.",
          points: ['camera', 'camera', 'done'],
        }), localized({
          hi: 'कैमरा फिर खुल गया। | नीचे वाला बटन दबाएँ तो कोड स्कैन हो जाएगा।',
          mr: 'कॅमेरा पुन्हा उघडला. | खालचं बटण दाबा, QR वाचला जाईल.',
          en: 'The camera is open again. | Tap the button below and it will read the QR.',
          points: ['camera', 'done'],
        })],
        stuck: [localized({
          hi: 'अभी सिर्फ़ स्कैन करेंगे, पैसे नहीं जाएँगे। | फिर दुकान का नाम चेक कर लेंगे।',
          mr: 'QR वाचल्याने पैसे जात नाहीत, फक्त दुकानाचं नाव येतं. | निर्धास्तपणे खालचं बटण दाबा.',
          en: 'Reading a QR does not send money. It only brings up the shop’s name. | You can safely tap the button below.',
          points: ['camera', 'done'],
        })],
      },
      hint: localized({
        hi: 'नीचे वाला बटन दबाइए, कैमरा दुकान का QR पढ़ लेगा।',
        mr: 'खालचं बटण दाबा, कॅमेरा दुकानाचा QR वाचेल.',
        en: 'Tap the button below, and the camera will read the shop’s QR.',
        points: ['done'],
      }),
    },
    {
      id: 'amount',
      kind: 'amount',
      field: 'amount',
      title: localized({ hi: 'कितने पैसे देने हैं?', mr: 'किती पैसे द्यायचे?', en: 'How much to pay?' }),
      guidance: {
        welcome: [localized({
          hi: 'ऊपर देखिए, दुकान का नाम अपने आप आ गया। शर्मा किराना स्टोर, यही हमारी दुकान है। | हर बार नाम पढ़ लीजिए, ताकि पैसे सही जगह जाएँ। | अब ढाई सौ रुपये लिखिए। दो, पाँच, शून्य। फिर हरा निशान दबाइए।',
          mr: 'वर बघा, दुकानाचं नाव आपोआप आलं. शर्मा किराणा स्टोअर, हेच आपलं दुकान आहे. | दर वेळी नाव वाचून घ्या, म्हणजे पैसे योग्य जागी जातील. | आता अडीचशे रुपये लिहा. दोन, पाच, शून्य. मग हिरवी खूण दाबा.',
          en: "Look at the top. The shop's name came up by itself: Sharma Kirana Store. That is our shop. | Read the name every time, so the money goes to the right place. | Now type two hundred and fifty. Two, five, zero. Then tap the green tick.",
          points: ['name', 'name', 'keypad'],
        }), localized({
          hi: 'दुकान का नाम ऊपर है, और नीचे रकम। | हमें ढाई सौ रुपये देने हैं। रकम देखिए, ठीक हो तो हरा निशान दबाइए।',
          mr: 'दुकानाचं नाव वर आहे, आणि खाली रक्कम. | आपल्याला अडीचशे रुपये द्यायचे आहेत. रक्कम बघा, बरोबर असेल तर हिरवी खूण दाबा.',
          en: 'The shop’s name is at the top, and the amount is below. | We need to pay two hundred and fifty rupees. Look at the amount, and if it is right, tap the green tick.',
          points: ['details', 'done'],
        })],
        right: [localized({
          hi: 'ढाई सौ लिखा है, ठीक है। | आगे बढ़ने के लिए हरा निशान दबाइए।',
          mr: 'अडीचशे लिहिलं आहे, बरोबर आहे. | पुढे जाण्यासाठी हिरवी खूण दाबा.',
          en: 'It says two hundred and fifty, which is right. | Tap the green tick to go on.',
          points: ['amount', 'done'],
        })],
        stuck: [localized({
          hi: 'नीचे के अंकों में से दो, फिर पाँच, फिर शून्य दबाइए। | कुछ गलत दब जाए, तो बाईं तरफ़ वाले तीर से मिट जाता है।',
          mr: 'खालच्या आकड्यांमधून दोन, मग पाच, मग शून्य दाबा. | काही चुकलं, तर डावीकडच्या बाणाने पुसता येतं.',
          en: 'From the numbers below, tap two, then five, then zero. | If you press a wrong one, the arrow on the left rubs it out.',
          points: ['keypad', 'erase'],
        })],
      },
      hint: localized({
        hi: 'दो, पाँच, शून्य दबाइए, फिर हरा निशान दबाइए।',
        mr: 'दोन, पाच, शून्य दाबा, मग हिरवी खूण दाबा.',
        en: 'Press two, five, zero, and then the green tick.',
        points: ['keypad'],
      }),
    },
    {
      id: 'review',
      kind: 'confirm',
      title: localized({ hi: 'भेजने से पहले देखिए', mr: 'पाठवण्याआधी बघा', en: 'Check before you pay' }),
      guidance: {
        welcome: [localized({
          hi: '{name}, अभी तक एक भी पैसा नहीं गया है। यहीं रुककर दो चीज़ें देखते हैं। | किसको, और कितना। दोनों पढ़ लीजिए। | ठीक हैं, तो नीचे वाला बटन दबाइए। फिर PIN पूछेगा, और PIN के बाद पैसे चले जाते हैं।',
          mr: '{name}, अजून एकही पैसा गेलेला नाही. इथेच थांबून दोन गोष्टी बघूया. | कोणाला, आणि किती. दोन्ही वाचून घ्या. | बरोबर असतील, तर खालचं बटण दाबा. मग PIN विचारेल, आणि PIN नंतर पैसे जातात.',
          en: '{name}, not one rupee has gone yet. Let us stop here and check two things. | Who, and how much. Read them both. | If they are right, tap the button below. It will ask for the PIN, and after the PIN the money goes.',
          points: ['', 'details', 'done'],
        }), localized({
          hi: 'आप वापस आ गए, और कोई पैसा नहीं गया। PIN से पहले कभी भी लौट सकते हैं। | नाम और रकम ठीक हों, तो नीचे वाला बटन दबाइए।',
          mr: 'तुम्ही मागे आलात, आणि काही पैसे गेले नाहीत. PIN च्या आधी कधीही परत येता येतं. | नाव आणि रक्कम बरोबर असेल, तर खालचं बटण दाबा.',
          en: 'We are on this page again, and no money has gone. You can always go back before the PIN. | If the name and amount are right, tap the button below.',
          points: ['', 'done'],
        })],
        stuck: [localized({
          hi: 'दुकान का नाम और रकम, दोनों मिला लीजिए। | ठीक लगें, तो नीचे वाला बटन दबाइए। असली ऐप में उस पर Pay लिखा होता है।',
          mr: 'दुकानाचं नाव आणि रक्कम, दोन्ही तपासून घ्या. | बरोबर वाटलं, तर खालचं बटण दाबा. खऱ्या ॲपमध्ये त्यावर Pay लिहिलेलं असतं.',
          en: 'Check the shop’s name and the amount. | If they look right, tap the button below. In a real app it says Pay.',
          points: ['details', 'done'],
        })],
      },
      hint: localized({
        hi: 'दुकान का नाम और रकम देखिए। ठीक हों, तो नीचे वाला बटन दबाइए।',
        mr: 'दुकानाचं नाव आणि रक्कम बघा. बरोबर असेल, तर खालचं बटण दाबा.',
        en: 'Look at the shop’s name and the amount. If they are right, tap the button below.',
        points: ['done'],
      }),
    },
    {
      id: 'pin',
      kind: 'pin',
      title: localized({ hi: 'UPI PIN डालिए', mr: 'UPI PIN टाका', en: 'Enter UPI PIN' }),
      guidance: {
        welcome: [localized({
          hi: 'यह PIN आपके पैसों की चाबी है। इसे डालते ही पैसे चले जाते हैं। | असली PIN कभी किसी को मत बताइए। बैंक वाले भी कभी नहीं पूछते। | यहाँ अपना असली PIN मत डालिए। ऊपर अभ्यास वाला PIN लिखा है, वही दबाइए। फिर हरा निशान।',
          mr: 'हा PIN म्हणजे तुमच्या पैशांची चावी आहे. तो टाकला की पैसे जातात. | खरा PIN कधीच कोणाला सांगू नका. बँकेतले लोकही कधी विचारत नाहीत. | इथे तुमचा खरा PIN टाकू नका. वर सरावाचा PIN लिहिला आहे, तोच दाबा. मग हिरवी खूण.',
          en: 'This PIN is the key to your money. Once you enter it, the money goes. | Never tell anyone your real PIN. Even the bank never asks for it. | Do not type your real PIN here. The practice PIN is written above. Press that one, then the green tick.',
          points: ['', '', 'note'],
        }), localized({
          hi: 'ऊपर अभ्यास वाला PIN लिखा है। अपना असली PIN मत डालिए। | वही चार अंक दबाइए, फिर हरा निशान।',
          mr: 'वर सरावाचा PIN लिहिला आहे. तुमचा खरा PIN टाकू नका. | तेच चार आकडे दाबा, मग हिरवी खूण.',
          en: 'The practice PIN is written above. Do not type your real one. | Press those four numbers, then the green tick.',
          points: ['note', 'keypad'],
        })],
        stuck: [localized({
          hi: 'ऊपर जो चार अंक लिखे हैं, उन्हें एक-एक करके दबाइए। | मन न हो, तो ऊपर वाले तीर से लौट भी सकते हैं। पैसे नहीं जाएँगे।',
          mr: 'वर जे चार आकडे लिहिले आहेत, ते एक-एक करून दाबा. | नको वाटलं, तर वरच्या बाणाने मागेही जाता येतं. पैसे जाणार नाहीत.',
          en: 'Press the four numbers written above, one at a time. | If you change your mind, the arrow at the top takes you back. No money will go.',
          points: ['note', ''],
        })],
      },
      says: {
        wrongPin: localized({
          hi: 'यह PIN नहीं मिला, इसलिए पैसे भी नहीं गए। घबराने की बात नहीं है। | ऊपर लिखा PIN देखकर फिर से दबाइए। असली ऐप में बार-बार गलत हो, तो थोड़ी देर रुक जाइए।',
          mr: 'हा PIN जुळला नाही, म्हणून पैसेही गेले नाहीत. घाबरायचं कारण नाही. | वर लिहिलेला PIN बघून पुन्हा दाबा. खऱ्या ॲपमध्ये सारखं चुकलं, तर थोडा वेळ थांबा.',
          en: 'That PIN did not match, so no money went either. There is nothing to worry about. | Look at the PIN above and press it again. In a real app, if it keeps failing, stop for a while.',
          points: ['', 'note'],
        }),
      },
      hint: localized({
        hi: 'ऊपर लिखा अभ्यास वाला PIN दबाइए, फिर हरा निशान। अपना असली PIN मत डालिए।',
        mr: 'वर लिहिलेला सरावाचा PIN दाबा, मग हिरवी खूण. तुमचा खरा PIN टाकू नका.',
        en: 'Press the practice PIN written above, then the green tick. Do not type your real PIN.',
        points: ['note'],
      }),
    },
    {
      id: 'done',
      kind: 'receipt',
      title: localized({ hi: 'पैसे पहुँच गए', mr: 'पैसे पोहोचले', en: 'Payment done' }),
      hint: localized({
        hi: 'पैसे पहुँच गए हैं। चाहें तो नीचे से एक बार और अभ्यास कीजिए।',
        mr: 'पैसे पोहोचले आहेत. हवं तर खालून आणखी एकदा सराव करा.',
        en: 'The payment is done. You can practise once more from the button below.',
      }),
    },
  ],
  rules: [
    {
      mistakeId: 'wrong-amount',
      field: 'amount',
      lines: {
        first: localized({
          hi: 'रकम एक बार फिर देखिए। हमें ढाई सौ रुपये देने हैं।',
          mr: 'रक्कम पुन्हा एकदा बघा. आपल्याला अडीचशे रुपये द्यायचे आहेत.',
          en: 'Look at the amount once more. We need to pay two hundred and fifty rupees.',
        }),
        again: localized({
          hi: 'अभी भी रकम अलग है। कोई बात नहीं, मिटाकर फिर से लिखिए।',
          mr: 'अजूनही रक्कम वेगळी आहे. काही हरकत नाही, पुसून पुन्हा लिहा.',
          en: 'The amount is still different. Never mind, rub it out and type it again.',
        }),
        more: localized({
          hi: 'देखिए, यह ढाई सौ से ज़्यादा लिखा है। एक शून्य भी बढ़ जाए, तो रकम दस गुना हो जाती है। | बाईं तरफ़ वाले तीर से मिटाइए, फिर दो, पाँच, शून्य लिखिए।',
          mr: 'बघा, हे अडीचशेपेक्षा जास्त लिहिलं आहे. एक शून्य जरी वाढलं, तरी रक्कम दहापट होते. | डावीकडच्या बाणाने पुसा, मग दोन, पाच, शून्य लिहा.',
          en: 'Look, this is more than two hundred and fifty. Even one extra zero makes it ten times as much. | Rub it out with the arrow on the left, then type two, five, zero.',
        }),
        less: localized({
          hi: 'यह ढाई सौ से कम है। दुकानदार को पूरे पैसे नहीं मिलेंगे। | बाईं तरफ़ वाले तीर से मिटाइए, फिर दो, पाँच, शून्य लिखिए।',
          mr: 'हे अडीचशेपेक्षा कमी आहे. दुकानदाराला पूर्ण पैसे मिळणार नाहीत. | डावीकडच्या बाणाने पुसा, मग दोन, पाच, शून्य लिहा.',
          en: 'This is less than two hundred and fifty. The shopkeeper would not get the full amount. | Rub it out with the arrow on the left, then type two, five, zero.',
        }),
        selfCorrected: localized({
          hi: 'आपने खुद देखकर रकम ठीक कर ली।',
          mr: 'तुम्ही स्वतः बघून रक्कम बरोबर केलीत.',
          en: 'You noticed it and fixed the amount yourself.',
        }),
        review: localized({
          hi: '{name}, यहाँ रुकिए। अभी पैसे नहीं गए हैं, इसलिए अभी ठीक हो सकता है। | हमें ढाई सौ देने हैं, पर यहाँ कुछ और लिखा है। | रकम के सामने बदलिए दबाइए।',
          mr: '{name}, इथे थांबा. अजून पैसे गेले नाहीत, म्हणून आत्ता नीट करता येईल. | आपल्याला अडीचशे द्यायचे आहेत, पण इथे काहीतरी वेगळं लिहिलं आहे. | रकमेसमोर बदला दाबा.',
          en: '{name}, stop here. The money has not gone yet, so we can still fix it. | We need to pay two hundred and fifty, but something else is written here. | Tap Change beside the amount.',
        }),
        consequence: localized({
          hi: '{name}, घबराइए मत, यह सच में नहीं हुआ। | पर असली ऐप में PIN डालने के बाद पैसे अपने आप वापस नहीं आते। दुकानदार से बात करनी पड़ती। | इसीलिए PIN से पहले रकम पढ़ते हैं। चलिए, वापस चलकर ठीक करते हैं।',
          mr: '{name}, घाबरू नका, हे खरंच झालं नाही. | पण खऱ्या ॲपमध्ये PIN टाकल्यानंतर पैसे आपोआप परत येत नाहीत. दुकानदाराशी बोलावं लागलं असतं. | म्हणूनच PIN च्या आधी रक्कम वाचायची. चला, मागे जाऊन नीट करूया.',
          en: "{name}, don't worry, this did not really happen. | But in a real app, once the PIN is entered, money does not come back by itself. We would have to talk to the shopkeeper. | That is why we read the amount before the PIN. Come, let's go back and fix it.",
        }),
        finishRight: localized({
          hi: '{name}, देखिए, पैसे दुकान पर पहुँच गए! नाम और रकम, दोनों बिल्कुल ठीक। | यह हरा निशान दुकानदार को दिखा दीजिए। | कभी निशान न आए, तो तुरंत दोबारा पैसे मत भेजिए। पहले पुराने भुगतान में देख लीजिए।',
          mr: '{name}, बघा, पैसे दुकानात पोहोचले! नाव आणि रक्कम, दोन्ही अगदी बरोबर. | ही हिरवी खूण दुकानदाराला दाखवा. | कधी खूण आली नाही, तर लगेच पुन्हा पैसे पाठवू नका. आधी जुने व्यवहार बघा.',
          en: '{name}, look, the money reached the shop! The name and the amount are both right. | Show this green tick to the shopkeeper. | If the tick ever does not come, do not pay again at once. Look in past payments first.',
          points: ['details', 'tick', ''],
        }),
        finishFixed: localized({
          hi: '{name}, पैसे दुकान पर पहुँच गए, और रकम भी सही है! | बीच में रकम अलग हो गई थी, पर आपने बदलकर ठीक कर ली। | असली ऐप में भी, PIN डालने से पहले रकम ऐसे ही पढ़ लीजिए।',
          mr: '{name}, पैसे दुकानात पोहोचले, आणि रक्कमही बरोबर आहे! | मध्ये रक्कम वेगळी झाली होती, पण तुम्ही बदलून नीट केलीत. | खऱ्या ॲपमध्येही, PIN टाकण्याआधी रक्कम अशीच वाचून घ्या.',
          en: '{name}, the money reached the shop, and the amount is right! | The amount was different for a moment, but you changed it and put it right. | In a real app too, read the amount like this before you enter the PIN.',
        }),
      },
      whatIf: localized({
        hi: 'दुकान को {chosen} चले जाते, जबकि देने {wanted} थे।',
        mr: 'दुकानाला {chosen} गेले असते, पण द्यायचे {wanted} होते.',
        en: 'The shop would have got {chosen}, but we owed {wanted}.',
      }),
    },
  ],
  variations: [
    { id: 'plain', initial: {} },
    {
      id: 'upi-collect',
      initial: {},
      goal: {
        wants: { request: 'decline' },
        short: localized({
          hi: 'हमें किसी से पैसे नहीं लेने हैं',
          mr: 'आपल्याला कोणाकडूनही पैसे घ्यायचे नाहीत',
          en: 'Nobody owes us any money',
        }),
        line: localized({
          hi: 'हमारा कोई रिफ़ंड नहीं आना है। संदेश पढ़कर सोचिए।',
          mr: 'आपला कोणताही रिफंड येणार नाही. मेसेज वाचून विचार करा.',
          en: 'We are not expecting any refund. Read the message and think.',
        }),
        facts: [
          {
            label: localized({ hi: 'क्या होगा', mr: 'काय होईल', en: 'What happens' }),
            value: localized({ hi: 'फ़ोन पर एक संदेश आएगा', mr: 'फोनवर एक मेसेज येईल', en: 'A message will come' }),
          },
          {
            label: localized({ hi: 'याद रखिए', mr: 'लक्षात ठेवा', en: 'Remember' }),
            value: localized({
              hi: 'हमारा कोई रिफ़ंड नहीं आना है',
              mr: 'आपला कोणताही रिफंड येणार नाही',
              en: 'We are not expecting any refund',
            }),
          },
          {
            label: localized({ hi: 'आपका काम', mr: 'तुमचं काम', en: 'Your task' }),
            value: localized({
              hi: 'संदेश पढ़कर ठीक बटन चुनना',
              mr: 'मेसेज वाचून योग्य बटण निवडणं',
              en: 'Read it and choose the right button',
            }),
          },
        ],
      },
      steps: requestSteps,
      rules: [requestRule],
    },
    // The amount is already filled in, with one zero too many.
    { id: 'upi-zero', initial: { amount: 2500 } },
  ],
};
