import { across, localized } from '@/i18n/localize';
import type { Line, PayHomeStep, PayOption, Point, Text } from '@/recipe/types';

export const words = (hi: string, mr: string, en: string): Text => localized({ hi, mr, en });
/** Names the part of the page that each beat is about. */
export const at = (line: Line, ...points: Point[]): Line => ({ ...line, points });
/** The same line, said to the learner by name. */
export const named = (line: Line): Line => ({
  ...line,
  ...across(l => '{name}, ' + (l === 'en' ? line.en[0].toLowerCase() + line.en.slice(1) : line[l])),
});
/** Counts the visits to the payment home, so that its full tour is given once. */
export const homeTour = 'home/welcome';
export const payName = words('सीखो पे', 'शिका पे', 'Seekho Pay');
export const tiles = {
  scan: words('QR स्कैन करें', 'QR स्कॅन करा', 'Scan QR'),
  mobile: words('मोबाइल नंबर', 'मोबाइल नंबर', 'Mobile number'),
  address: words('यूपीआई आईडी', 'यूपीआय आयडी', 'UPI ID'),
  bank: words('बैंक खाता', 'बँक खातं', 'Bank account'),
  balance: words('बैलेंस देखें', 'शिल्लक बघा', 'Check balance'),
  history: words('पुराने भुगतान', 'जुने व्यवहार', 'Past payments'),
};

export const meena = words('मीना', 'मीना', 'Meena');
/** Invented people who were paid before. Meena is not here, so the learner finds the right button. */
export const people = [words('रमेश', 'रमेश', 'Ramesh'), words('अनीता', 'अनिता', 'Anita'), words('सुनील', 'सुनील', 'Sunil'), words('कविता', 'कविता', 'Kavita')];

const says = {
  scan: words(
    'दुकान पर चौकोर निशान दिखता है ना? | उसे पढ़ने से दुकान का नाम आता है।',
    'दुकानात चौकोनी खूण दिसते ना? | ती वाचली की दुकानाचं नाव दिसतं.',
    'See that square pattern at the shop? | This reads it and shows the shop’s name.',
  ),
  mobile: words(
    'यहाँ मोबाइल नंबर लिखते हैं। | उससे जुड़े खाते का नाम देखकर पैसे भेज सकते हैं।',
    'इथे मोबाइल नंबर लिहितात. | त्या नंबरला जोडलेल्या खात्याचं नाव बघून पैसे पाठवता येतात.',
    'Here you type a mobile number. | You can check the name linked to it before sending money.',
  ),
  address: words(
    'यूपीआई आईडी को खाते का पता समझ लीजिए। | ये हो तो पैसे भेजने के लिए बैंक का खाता नंबर नहीं चाहिए।',
    'यूपीआय आयडी म्हणजे खात्याचा पत्ता. | यावर पैसे पाठवायला खाते क्रमांक लागत नाही.',
    'A UPI ID is an address for an account. | You can use it without knowing the account number.',
  ),
  bank: words(
    'खाता नंबर और बैंक की शाखा का कोड हो तो यहाँ से पैसे भेजते हैं।',
    'खाते क्रमांक आणि बँकेच्या शाखेचा कोड असेल तर इथून पैसे पाठवतात.',
    'Use this when someone gives you an account number and a bank branch code.',
  ),
  balance: words(
    'यहाँ अपने खाते में कितने पैसे हैं, वो देखते हैं। | देखने से पैसे नहीं जाते।',
    'इथे आपल्या खात्यात किती पैसे आहेत ते बघतात. | बघितल्याने पैसे जात नाहीत.',
    'This shows how much is in your account. | Looking at it moves no money.',
  ),
  history: words(
    'यहाँ पिछले भुगतान दिखते हैं। | दोबारा भेजने से पहले देखिए कि पैसे पहुँचे या नहीं।',
    'इथे आधीचे व्यवहार दिसतात. | पुन्हा पाठवण्याआधी पैसे पोहोचले का ते बघा.',
    'These are your earlier payments. | Before paying again, look here to see if the first payment went through.',
  ),
  search: words(
    'यहाँ नाम या नंबर लिखकर किसी को ढूँढते हैं। | आज इसकी ज़रूरत नहीं, हम नीचे वाले बटन से चलेंगे।',
    'इथे नाव किंवा नंबर लिहून कुणाला शोधतात. | आज याची गरज नाही, आपण खालच्या बटणाने जाऊया.',
    'You can find someone here by typing a name or number. | We don’t need it today. We’ll use a button below.',
  ),
  people: words(
    'ये वो लोग हैं जिन्हें पहले पैसे भेजे थे। | आज इनमें से किसी को नहीं भेजना है। नाम दबाने से पैसे नहीं जाते।',
    'या लोकांना आधी पैसे पाठवले होते. | आज यांच्यापैकी कुणालाही पाठवायचे नाहीत. नाव दाबल्याने पैसे जात नाहीत.',
    'These are people who were paid before. | We’re not paying any of them today. Tapping a name sends no money.',
  ),
  you: words(
    'यह आपका अपना पन्ना है। | यहाँ अपना बैंक खाता और ऐप की सेटिंग मिलती है।',
    'हे तुमचं स्वतःचं पान आहे. | इथे तुमचं बँक खातं आणि ॲपची सेटिंग मिळते.',
    'This is your own page. | Your bank account and the app’s settings are here.',
  ),
};

/** From the top of the page to the bottom. */
const tourOf = words(
  'चलिए, पहले यह पन्ना देख लेते हैं। सबसे ऊपर नाम या नंबर से किसी को ढूँढते हैं। | इन नीले बटनों से पैसे भेजते हैं, सिर्फ़ दबाने से पैसे नहीं जाते। | यहाँ अपना बैलेंस और पुराने भुगतान देखते हैं। | और यहाँ वो लोग हैं, जिन्हें पहले पैसे भेजे थे।',
  'चला, आधी हे पान बघून घेऊया. सगळ्यात वर नाव किंवा नंबरने कुणाला शोधतात. | या निळ्या बटणांनी पैसे पाठवतात, फक्त दाबल्याने पैसे जात नाहीत. | इथे आपली शिल्लक आणि जुने व्यवहार बघतात. | आणि इथे ते लोक आहेत, ज्यांना आधी पैसे पाठवले होते.',
  'Let’s look around this page first. At the top, you find someone by name or number. | These blue buttons are for sending money. Tapping one sends nothing by itself. | Here you see your balance and past payments. | And these are people who were paid before.',
);

export function payHome(
  target: Exclude<PayOption, 'history'>,
  goal: Line = words(
    'दुकान पर ढाई सौ रुपये देने हैं। चौकोर निशान को QR कहते हैं।',
    'दुकानात अडीचशे रुपये द्यायचे आहेत. चौकोनी खुणेला QR म्हणतात.',
    'We owe the shop two hundred and fifty rupees. That square pattern is called a QR code.',
  ),
): PayHomeStep {
  const tile = tiles[target];
  const hint = at(words('यहाँ ' + tile.hi + ' पर दबाइए।', 'इथे ' + tile.mr + ' वर दाबा.', 'Tap ' + tile.en + '.'), target);
  const task = at(words(goal.hi + ' | ' + hint.hi, goal.mr + ' | ' + hint.mr, goal.en + ' | ' + hint.en), '', target);
  const tour = at(
    words(
      tourOf.hi + ' | ' + task.hi,
      tourOf.mr + ' | ' + task.mr,
      tourOf.en + ' | ' + task.en,
    ),
    'search', 'tiles', 'pills', 'people', '', target,
  );
  return {
    id: 'home',
    kind: 'pay-home',
    title: payName,
    target,
    tiles,
    // Each answer rings what she tapped.
    says: Object.fromEntries(
      Object.entries(says).map(([id, line]) => [id, at(line, ...line.hi.split(' | ').map(() => id as Point))]),
    ),
    hint,
    guidance: { welcome: [named(tour), named(task)], stuck: [hint] },
  };
}
