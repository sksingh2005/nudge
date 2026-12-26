import { at, named, payHome, payName, tiles, words } from '@/recipe/pay-home';
import type { CallerStep, PinStep, Recipe, ReceiptStep, Rule } from '@/recipe/types';
import { upi } from '@/recipe/upi';

const goal = words(
  'आज देखते हैं अपने खाते में कितने पैसे हैं।',
  'आज आपल्या खात्यात किती पैसे आहेत ते बघूया.',
  'Let’s see how much is in our account.',
);
const home = payHome('balance', goal);
const [, shortWelcome] = home.guidance!.welcome!;
const hint = at(words(
  'अपने ऐप में ऊपर वाला अभ्यास PIN दबाइए। फिर हरा निशान।',
  'आपल्या ॲपमध्ये वरचा सरावाचा PIN दाबा. मग हिरवी खूण.',
  'In your own app, use the practice PIN above. Then tap the green tick.',
), 'note');
const pin: PinStep = {
  kind: 'pin',
  id: 'pin',
  balance: true,
  title: tiles.balance,
  hint,
  guidance: {
    welcome: [
      at(words(
        'बैलेंस देखने और पैसे भेजने के लिए PIN लगता है। | पैसे पाने के लिए कभी नहीं। यहाँ सिर्फ़ बैलेंस दिखेगा। | ऊपर लिखा अभ्यास वाला PIN दबाइए, फिर हरा निशान।',
        'शिल्लक बघायला आणि पैसे पाठवायला PIN लागतो. | पैसे मिळवायला कधीच नाही. इथे फक्त शिल्लक दिसेल. | वरचा सरावाचा PIN दाबा, मग हिरवी खूण.',
        'You use a PIN to check your balance or send money. | You never enter a PIN to receive money. Here you’ll only see the balance. | Use the practice PIN above, then tap the green tick.',
      ), '', '', 'note'),
      hint,
    ],
    stuck: [hint],
  },
  says: {
    wrongPin: at(words(
      'अंक मेल नहीं खाए। | आराम से ऊपर वाला अभ्यास PIN देखकर फिर दबाइए।',
      'अंक जुळले नाहीत. | सावकाश वरचा सरावाचा PIN बघून पुन्हा दाबा.',
      'Those digits didn’t match. | Take your time and try the practice PIN shown above.',
    ), '', 'note'),
  },
};
const finish = at(words(
  'आपने खुद बैलेंस देख लिया। एक रुपया भी नहीं गया। | कोई फ़ोन करके पूछे तो न PIN बताइए, न बैलेंस।',
  'तुम्ही स्वतः शिल्लक पाहिलीत. एक रुपयाही गेला नाही. | कोणी फोन करून विचारलं तर PIN आणि शिल्लक दोन्ही सांगू नका.',
  'You checked your balance yourself. No money moved. | Keep both your PIN and your balance private, whoever calls.',
), 'amount', 'privacy');
const result: ReceiptStep = {
  id: 'done',
  kind: 'receipt',
  balanceInr: 8450,
  title: tiles.balance,
  hint: finish,
  guidance: { welcome: [named(finish)] },
};
const decline = words('फ़ोन काटिए', 'फोन ठेवा', 'Hang up');
const safe = at(words(
  'फ़ोन काटिए और अपने ऐप में खुद बैलेंस देखिए।',
  'फोन ठेवा आणि स्वतःच्या ॲपमध्ये शिल्लक बघा.',
  'Hang up and check the balance in your own app.',
), 'decline');
const caller: CallerStep = {
  id: 'call',
  kind: 'caller',
  field: 'caller',
  title: words('अनजान फ़ोन', 'अनोळखी फोन', 'Unknown caller'),
  message: words(
    '“बैंक से बोल रहे हैं। PIN बताइए, आपका बैलेंस देख देते हैं।”',
    '“बँकेतून बोलतोय. PIN सांगा, तुमची शिल्लक बघून देतो.”',
    '“Calling from the bank. Tell me your PIN and I’ll check your balance for you.”',
  ),
  accept: words('मदद लें', 'मदत घ्या', 'Accept help'),
  decline,
  hint: safe,
  guidance: {
    welcome: [
      at(words(
        'सुनिए, कोई बैंक का नाम लेकर फ़ोन पर PIN माँग रहा है। | नीचे दो रास्ते हैं। अपना PIN किसी को बताने की ज़रूरत नहीं।',
        'बघा, कोणी बँकेचं नाव घेऊन फोनवर PIN मागतंय. | खाली दोन पर्याय आहेत. कोणालाही PIN सांगायची गरज नाही.',
        'Someone calling in the bank’s name wants your PIN. | There are two choices below. You never need to tell anyone your PIN.',
      ), 'message', 'choices'),
    ],
    stuck: [safe],
    right: [safe],
  },
};
const warning = words(
  'ये मदद के बहाने PIN माँग रहे हैं। बैंक कभी फ़ोन पर PIN नहीं पूछता। | फ़ोन काटिए दबाइए।',
  'मदतीच्या नावाखाली PIN मागत आहेत. बँक कधी फोनवर PIN विचारत नाही. | फोन ठेवा दाबा.',
  'They’re asking for a PIN while offering help. Your bank never asks for it by phone. | Tap Hang up.',
);
const rule: Rule = {
  field: 'caller',
  mistakeId: 'caller-pin',
  lines: {
    first: warning,
    again: warning,
    selfCorrected: safe,
    review: named(words(
      'फ़ोन अभी चालू है। PIN किसी को मत बताइए। | ऊपर के तीर से लौटकर फ़ोन काटिए।',
      'फोन अजून चालू आहे. कोणालाही PIN सांगू नका. | वरच्या बाणाने मागे जाऊन फोन ठेवा.',
      'The caller is still on the line. Keep your PIN private. | Go back with the top arrow and hang up.',
    )),
    consequence: named(words(
      'यह अभ्यास था। किसी को आपका PIN नहीं मिला। | फ़ोन पर PIN बताने से खाता ख़तरे में पड़ सकता है। चलिए, लौटकर फ़ोन काटते हैं।',
      'हा सराव होता. कोणालाही तुमचा PIN मिळाला नाही. | फोनवर PIN सांगितला तर खातं धोक्यात येऊ शकतं. मागे जाऊन फोन ठेवूया.',
      'This was practice. Nobody got your PIN. | Telling a caller your PIN could put your account at risk. Let’s go back and hang up.',
    )),
    finishRight: named(finish),
    finishFixed: named(finish),
  },
  whatIf: words(
    'फ़ोन पर PIN बताते तो आपका खाता ख़तरे में पड़ सकता था।',
    'फोनवर PIN सांगितला असता तर खातं धोक्यात आलं असतं.',
    'Sharing your PIN with a caller could put your account at risk.',
  ),
};

export const balance: Recipe = {
  id: 'upi-balance',
  appName: payName,
  picture: 'upi',
  route: { from: upi.route.from, to: upi.route.from },
  goal: {
    wants: {},
    short: words('अपना बैलेंस देखना है', 'आपली शिल्लक बघायची आहे', 'Check your balance'),
    line: goal,
    facts: [
      { label: words('क्या करें', 'काय करायचं', 'Task'), value: tiles.balance },
      { label: words('खाता', 'खातं', 'Account'), value: words('अभ्यास बैंक', 'सराव बँक', 'Practice Bank') },
      {
        label: words('याद रखिए', 'लक्षात ठेवा', 'Remember'),
        value: words('पैसे नहीं भेजने हैं', 'पैसे पाठवायचे नाहीत', 'No payment needed'),
      },
    ],
  },
  steps: [home, pin, result],
  rules: [],
  variations: [
    { id: 'plain', initial: {} },
    {
      id: 'balance-call',
      initial: {},
      rules: [rule],
      goal: {
        wants: { caller: 'decline' },
        short: words('खुद बैलेंस देखना है', 'स्वतः शिल्लक बघायची आहे', 'Check your balance yourself'),
        line: goal,
        facts: [
          {
            label: caller.title,
            value: words('कोई मदद करना चाहेगा', 'कोणी मदत देऊ करेल', 'Someone will offer help'),
          },
          { label: words('काम', 'काम', 'Task'), value: tiles.balance },
        ],
      },
      steps: [
        { ...home, id: 'call-home', guidance: { ...home.guidance, welcome: [shortWelcome] } },
        caller,
        { ...pin, id: 'call-pin' },
        { ...result, id: 'call-done', guidance: undefined },
      ],
    },
  ],
};
