import { at, meena, named, payHome, payName, tiles, words } from '@/recipe/pay-home';
import type { Recipe, Rule, Text, TransferMethod } from '@/recipe/types';
import { upi } from '@/recipe/upi';

const other = words('रीना', 'रीना', 'Reena');
const lessons = {
  mobile: {
    amount: 500,
    goal: words(
      'आज मीना को उनके मोबाइल नंबर पर पाँच सौ रुपये भेजते हैं।',
      'आज मीनाला तिच्या मोबाइल नंबरवर पाचशे रुपये पाठवूया.',
      'Let’s send Meena five hundred rupees using her mobile number.',
    ),
    entry: at(words(
      'ऊपर मीना का अभ्यास वाला नंबर है। | उसके दस अंक लिखिए। हरा निशान दबाएँगे तो नाम दिखेगा।',
      'वर मीनाचा सरावाचा नंबर आहे. | त्याचे दहा अंक लिहा. हिरवी खूण दाबली की नाव दिसेल.',
      'Meena’s practice number is above. | Type its ten digits, then tap the green tick to see the name.',
    ), 'slip', 'keypad'),
    hint: at(words(
      'पाँच पाँच अंक मिलाकर हरा निशान दबाइए।',
      'पाच पाच अंक जुळवून हिरवी खूण दाबा.',
      'Compare five digits at a time. Then tap the green tick.',
    ), 'done'),
  },
  address: {
    amount: 300,
    goal: words(
      'आज मीना की यूपीआई आईडी से उन्हें तीन सौ रुपये भेजते हैं।',
      'आज मीनाच्या यूपीआय आयडीवर तिला तीनशे रुपये पाठवूया.',
      'Let’s send Meena three hundred rupees using her UPI ID.',
    ),
    entry: at(words(
      'ऊपर मीना की आईडी है। बीच का निशान ऐट कहलाता है। | दोनों तरफ़ के अक्षर वैसे ही लिखिए। फिर नाम जाँचें दबाइए।',
      'वर मीनाचा आयडी आहे. मधल्या खुणेला ॲट म्हणतात. | दोन्ही बाजूंची अक्षरं तशीच लिहा. मग नाव तपासा दाबा.',
      'Meena’s ID is above. The sign in the middle is called at. | Copy the letters on both sides, including the sign. Then tap Verify name.',
    ), 'slip', 'entry'),
    hint: at(words(
      'एक अक्षर बदलने से भी नाम बदल सकता है। | ऊपर से मिलाकर नाम जाँचें दबाइए।',
      'एक अक्षर बदललं तरी नाव बदलू शकतं. | वरच्या आयडीशी जुळवून नाव तपासा दाबा.',
      'Even one different letter can bring up a different person. | Compare with the ID above and tap Verify name.',
    ), 'slip', 'done'),
  },
  bank: {
    amount: 1000,
    goal: words(
      'आज मीना के बैंक खाते में एक हज़ार रुपये भेजते हैं।',
      'आज मीनाच्या बँक खात्यात एक हजार रुपये पाठवूया.',
      'Let’s send a thousand rupees to Meena’s bank account.',
    ),
    entry: at(words(
      'पर्ची पर खाता नंबर है। चार चार अंक मिलाकर लिखिए। | दूसरा कोड बैंक की शाखा बताता है। उसे भी लिखकर नाम जाँचें दबाइए।',
      'चिठ्ठीवर खाते क्रमांक आहे. चार चार अंक बघून लिहा. | दुसरा कोड बँकेची शाखा सांगतो. तोही लिहून नाव तपासा दाबा.',
      'The slip shows Meena’s account number. Copy four digits at a time. | The IFSC identifies the bank branch. Copy that too and tap Verify name.',
    ), 'slip', 'code'),
    hint: at(words(
      'पर्ची से खाता नंबर और शाखा का कोड मिला लीजिए। | फिर नाम जाँचें दबाइए।',
      'चिठ्ठीवरचा खाते क्रमांक आणि शाखेचा कोड तपासा. | मग नाव तपासा दाबा.',
      'Compare the account number and branch code with the slip. | Then tap Verify name.',
    ), 'slip', 'done'),
  },
};

const matched = at(words(
  'मीना का नाम आया है। | नाम मिल जाए तभी आगे बढ़िए।',
  'मीनाचं नाव आलं आहे. | नाव जुळलं तरच पुढे जा.',
  'There’s Meena’s name. | Only go ahead when the name matches.',
), 'name', 'done');
const finished = at(words(
  'आपने मीना का नाम और रकम दोनों मिलाए। | कभी भुगतान अटका लगे, तो फिर से भेजने से पहले पुराने भुगतान देखिए।',
  'तुम्ही मीनाचं नाव आणि रक्कम दोन्ही तपासलीत. | व्यवहार अडकला असं वाटलं तर पुन्हा पाठवण्याआधी जुने व्यवहार बघा.',
  'You checked both Meena’s name and the amount. | If a payment seems stuck, check past payments before sending again.',
), 'details', '');
const recipientRule: Rule = {
  mistakeId: 'wrong-person',
  field: 'recipient',
  lines: {
    first: words(
      'यहाँ रीना लिखा है। हमें तो मीना को भेजने हैं। | बदलिए दबाकर पर्ची से फिर मिला लेते हैं।',
      'इथे रीना लिहिलंय. आपल्याला मीनाला पाठवायचे आहेत. | बदला दाबून चिठ्ठीशी पुन्हा जुळवून बघूया.',
      'It says Reena here. We meant to pay Meena. | Tap Change and let’s compare with the slip again.',
    ),
    again: words(
      'मीना और रीना सुनने में कितने मिलते हैं। | पैसे रीना के पास चले जाएँगे। बदलिए दबाइए।',
      'मीना आणि रीना किती सारखं ऐकू येतं. | पैसे रीनाकडे जातील. बदला दाबा.',
      'Meena and Reena sound so alike. | This would pay Reena. Tap Change.',
    ),
    selfCorrected: matched,
    review: named(words(
      'एक बार नाम देखिए। पैसे मीना की जगह रीना को जाएँगे। | नाम के पास बदलिए दबाइए।',
      'एकदा नाव बघा. पैसे मीनाऐवजी रीनाला जातील. | नावाजवळ बदला दाबा.',
      'Look at the name once more. This would pay Reena instead of Meena. | Tap Change beside the name.',
    )),
    consequence: named(words(
      'यह सिर्फ़ अभ्यास था। पैसे नहीं गए। | असली ऐप में रीना को पैसे चले जाते। वापस चलकर नाम मिलाते हैं।',
      'हा फक्त सराव होता. पैसे गेले नाहीत. | खऱ्या ॲपमध्ये पैसे रीनाला गेले असते. मागे जाऊन नाव तपासूया.',
      'This was practice. No money moved. | A real payment would have gone to Reena. Let’s go back and check the name.',
    )),
    finishRight: named(finished),
    finishFixed: named(words(
      'पहले रीना लिखा था। आपने फिर से देखकर मीना को भेजे। | असली ऐप में भी नाम ऐसे ही मिलाइए।',
      'आधी रीना दिसत होतं. तुम्ही पुन्हा बघून मीनाला पाठवलेत. | खऱ्या ॲपमध्येही असंच नाव तपासा.',
      'It said Reena at first. You checked again and paid Meena. | Compare names like that in a real app too.',
    )),
  },
  whatIf: words(
    '{total} मीना की जगह रीना को चले जाते।',
    '{total} मीनाऐवजी रीनाला गेले असते.',
    'Reena would have received {total} instead of Meena.',
  ),
};

const amountHint = words(
  'ऊपर जितने रुपये लिखे हैं, उतने नीचे लिखिए। फिर हरा निशान दबाइए।',
  'वर जितके रुपये लिहिले आहेत तितके खाली लिहा. मग हिरवी खूण दाबा.',
  'Type the amount from the goal above. Then tap the green tick.',
);
const amountRule: Rule = {
  mistakeId: 'wrong-amount',
  field: 'amount',
  lines: {
    first: amountHint,
    again: amountHint,
    more: words(
      'यह रकम ज़्यादा है। | बाएँ तीर से मिटाकर ऊपर वाली रकम लिखिए।',
      'ही रक्कम जास्त आहे. | डाव्या बाणाने पुसून वरची रक्कम लिहा.',
      'This is more than we meant to send. | Use the left arrow to erase and copy the amount above.',
    ),
    less: words(
      'यह रकम कम है। | बाएँ तीर से मिटाकर ऊपर वाली रकम लिखिए।',
      'ही रक्कम कमी आहे. | डाव्या बाणाने पुसून वरची रक्कम लिहा.',
      'This is less than we meant to send. | Use the left arrow to erase and copy the amount above.',
    ),
    selfCorrected: at(words('अब रकम मिल गई।', 'आता रक्कम जुळली.', 'Now the amounts match.'), 'done'),
    review: named(words(
      'ऊपर की रकम और यहाँ की रकम अलग हैं। | रकम के पास बदलिए दबाइए।',
      'वरची आणि इथली रक्कम वेगळी आहे. | रकमेपाशी बदला दाबा.',
      'The amount here differs from the goal above. | Tap Change beside the amount.',
    )),
    consequence: named(words(
      'यहाँ पैसे नहीं गए। | असली ऐप में यही रकम जाती। चलिए, वापस जाकर बदलते हैं।',
      'इथे पैसे गेले नाहीत. | खऱ्या ॲपमध्ये हीच रक्कम गेली असती. चला, मागे जाऊन बदलूया.',
      'No money moved here. | A real app would have sent this amount. Let’s go back and change it.',
    )),
    finishRight: named(finished),
    finishFixed: named(words(
      'आपने रकम दोबारा देखकर बदल ली। | अब मीना को पूरे पैसे मिले हैं।',
      'तुम्ही रक्कम पुन्हा बघून बदललीत. | आता मीनाला पूर्ण पैसे मिळाले.',
      'You checked again and changed the amount. | Now Meena has the amount we intended.',
    )),
  },
  whatIf: words(
    '{wanted} की जगह {chosen} चले जाते।',
    '{wanted} ऐवजी {chosen} गेले असते.',
    'You would have sent {chosen} instead of {wanted}.',
  ),
};

const check = at(words(
  'किसको और कितना, दोनों पढ़ लीजिए। | ठीक हों तो नीचे वाला बटन दबाइए। अगला पन्ना PIN का है।',
  'कोणाला आणि किती ते वाचून घ्या. | बरोबर असेल तर खालचं बटण दाबा. पुढे PIN विचारेल.',
  'Read the name and the amount together. | If both match, tap the button below. The next page asks for a PIN.',
), 'details', 'done');
const amountText: Text = words('{amount}', '{amount}', '{amount}');

function transfer(method: TransferMethod): Recipe {
  const { amount, goal, entry, hint } = lessons[method];
  return {
    id: 'upi-' + method,
    appName: payName,
    picture: 'upi',
    route: { from: upi.route.from, to: meena },
    goal: {
      wants: { recipient: 'meena', amount },
      short: words('मीना को {amount} भेजने हैं', 'मीनाला {amount} पाठवायचे आहेत', 'Send {amount} to Meena'),
      line: goal,
      facts: [
        { label: words('किसको', 'कोणाला', 'To'), value: meena },
        { label: words('कितने', 'किती', 'Amount'), value: amountText },
        { label: words('कैसे', 'कसे', 'Using'), value: tiles[method] },
      ],
    },
    steps: [
      payHome(method, goal),
      {
        id: 'recipient',
        kind: 'recipient',
        method,
        field: 'recipient',
        title: tiles[method],
        other,
        hint,
        guidance: { welcome: [entry, hint], right: [matched], stuck: [hint] },
        says: { edit: hint },
      },
      {
        id: 'amount',
        kind: 'amount',
        field: 'amount',
        title: words('कितने रुपये भेजें?', 'किती रुपये पाठवायचे?', 'How much to send?'),
        hint: at(amountHint, 'keypad'),
        guidance: { welcome: [at(amountHint, 'keypad')], stuck: [at(amountHint, 'keypad')], right: [amountRule.lines.selfCorrected] },
      },
      {
        id: 'review',
        kind: 'confirm',
        title: words('भेजने से पहले देखिए', 'पाठवण्याआधी बघा', 'Check before sending'),
        hint: check,
        guidance: { welcome: [check], stuck: [check] },
      },
      ...upi.steps.filter((step) => step.kind === 'pin' || step.kind === 'receipt'),
    ],
    rules: [recipientRule, amountRule],
    variations: [
      { id: 'plain', initial: {} },
      { id: method + '-lookalike', initial: { recipient: 'other' } },
    ],
  };
}

export const transfers = [transfer('mobile'), transfer('address'), transfer('bank')];
