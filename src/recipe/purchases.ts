import { across, localized } from '@/i18n/localize';
import { at, payName, words as t } from '@/recipe/pay-home';
import type { ChoiceOption, ChooseStep, Line, Point, Recipe, Rule, Step, Text } from '@/recipe/types';
import { bill, labels } from '@/recipe/sample-bill';
import { upi } from '@/recipe/upi';

export const rechargeName = t('मोबाइल रिचार्ज', 'मोबाइल रिचार्ज', 'Mobile recharge');
export const powerName = t('बिजली बिल', 'वीज बिल', 'Electricity bill');
export const bills = t('रिचार्ज और बिल', 'रिचार्ज आणि बिल', 'Recharge & bills');
const home = t('घर', 'घर', 'Home');
const office = t('दफ़्तर', 'ऑफिस', 'Office');
const next = t('आगे बढ़िए', 'पुढे जा', 'Continue');
const actions: Record<string, Text> = {
  doctor: t('दिन चुनें', 'दिवस निवडा', 'Choose day'),
  day: t('समय देखें', 'वेळा पाहा', 'See time slots'),
  slot: t('मरीज़ चुनें', 'रुग्ण निवडा', 'Select patient'),
  connection: t('सिलेंडर चुनें', 'सिलिंडर निवडा', 'Choose cylinder'),
  refill: t('पता चुनें', 'पत्ता निवडा', 'Choose address'),
  address: t('भुगतान का तरीका', 'पैसे देण्याची पद्धत', 'Payment options'),
  number: t('प्लान देखें', 'प्लॅन पाहा', 'View plans'),
  provider: t('ग्राहक चुनें', 'ग्राहक निवडा', 'Choose consumer'),
  consumer: t('बिल देखें', 'बिलं पाहा', 'View bills'),
};
const check = t('रकम जाँचिए', 'रक्कम तपासा', 'Check amount');
export const option = (id: string, label: Text, detail?: Text, priceInr?: number): ChoiceOption => ({ id, label, detail, priceInr });

export function tour(...parts: [Point, Text][]): Line {
  const join = (language: keyof Text) => parts.map(([, words]) => words[language]).join(' | ');
  return at(across(join), ...parts.map(([point]) => point));
}

export function choice(id: string, title: Text, label: Text, options: ChoiceOption[], welcome: Line, button = actions[id] ?? next, confirmation?: Text, sample?: ChooseStep['sample']): ChooseStep {
  const right: ChooseStep['guidance'] = confirmation ? { right: [at(confirmation, 'done')] } : {};
  return { kind: 'choose', id, field: id, title, label, options, next: button, sample,
    hint: welcome, guidance: { welcome: [welcome], ...right, stuck: [welcome] } };
}

const fixed = t('हाँ, अब ये हमारे काम का है।', 'हो, आता आपल्याला हवं ते निवडलं.', 'That matches what we need.');
export function rule(field: string, first: Text): Rule {
  return { field, mistakeId: 'check-' + field, whatIf: first,
    lines: { first, review: first, consequence: first, selfCorrected: fixed } };
}

const confirm = tour(
  ['details', t('कंपनी का नाम, रकम और चुनी हुई जानकारी मिलाइए। यहीं से उन्हें बदल भी सकते हैं।', 'कंपनीचं नाव, रक्कम आणि निवडलेली माहिती तपासा. इथून ती बदलताही येते.', 'Check the provider, the amount and the details you selected. You can change them here before paying.')],
  ['done', t('सही है तो नीचे दबाइए। आगे सिर्फ़ दिखाया हुआ अभ्यास पिन डालिए।', 'बरोबर असेल तर खाली दाबा. पुढे फक्त दाखवलेला सराव पिन वापरा.', 'If both match, tap below. On the next screen use only the practice PIN shown there.')],
);
export const checkout: Step[] = [
  { id: 'confirm', kind: 'confirm', title: payName, hint: confirm, guidance: { welcome: [confirm] } },
  ...upi.steps.filter(step => step.kind === 'pin'),
];

function lesson(id: string, name: Text, merchant: Text, purchase: NonNullable<Recipe['purchase']>, goal: Text, picks: ChooseStep[],
  checks: [string, string, Text][], finish: Text): Recipe {
  const receipt = at(finish, 'tick');
  return {
    id, appName: payName, picture: 'upi',
    purchase, route: { from: payName, to: merchant },
    goal: { wants: Object.fromEntries(checks.map(([field, value]) => [field, value])),
      short: goal, line: picks[0].hint, facts: [{ label: name, value: goal }] },
    rules: checks.map(([field, , message]) => rule(field, message)),
    steps: [...picks, ...checkout, { id: 'receipt', kind: 'receipt', title: name, hint: receipt, guidance: { welcome: [receipt] } }],
    variations: [{ id: 'plain', initial: {} }],
  };
}

const sim = t('उड़ान मोबाइल', 'उडान मोबाइल', 'Udaan Mobile');
const power = t('किरण बिजली', 'किरण वीज', 'Kiran Power');
const myNumber = t('मेरा नंबर · ••42', 'माझा नंबर · ••42', 'My number · ••42');
const plan = t('₹249 · 28 दिन', '₹249 · 28 दिवस', '₹249 · 28 days');
export const recharge = lesson('recharge', rechargeName, sim, { total: 249, priceField: 'plan' },
  t('42 वाले अपने नंबर पर 28 दिन का ₹249 का रिचार्ज कीजिए।', '42 ने संपणाऱ्या आपल्या नंबरवर 28 दिवसांचा ₹249 चा रिचार्ज करा.', 'Recharge your number ending in 42 for 28 days at ₹249.'), [
    choice('number', rechargeName, t('अभ्यास के नंबर', 'सरावाचे नंबर', 'Practice numbers'), [
      option('family', t('परिवार · ••24', 'कुटुंब · ••24', 'Family · ••24'), sim), option('mine', myNumber, sim),
    ], tour(
      ['choices', t('रिचार्ज में पहले नंबर के आखिरी अंक मिलाइए। हमारे अभ्यास नंबर के आखिर में चार दो हैं।', 'रिचार्जसाठी शेवटचे अंक तपासा. आपल्या सराव नंबरच्या शेवटी चार दोन आहेत.', 'First check the last digits of the saved number. Ours ends in four, two. You don’t need to enter a real number.')],
      ['done', t('नंबर के नीचे कंपनी का नाम है। जाँचकर आगे बढ़िए।', 'नंबरखाली कंपनीचं नाव आहे. तपासून पुढे जा.', 'The name below the number is the mobile operator. Check it, then continue.')]), undefined,
      t('हाँ, आखिर में चार दो हैं। अब प्लान देख लेते हैं।', 'हो, शेवटी चार दोन आहेत. आता प्लान बघूया.', 'That’s the one ending in four two. Let’s look at the plans.')),
    choice('plan', sim, t('प्रीपेड प्लान', 'प्रीपेड प्लॅन', 'Prepaid plans'), [
      option('week', t('₹99 · 7 दिन', '₹99 · 7 दिवस', '₹99 · 7 days'), t('कुल 2 जीबी', 'एकूण 2 जीबी', '2 GB total'), 99),
      option('month', plan, t('रोज़ 1 जीबी · कॉल शामिल', 'रोज 1 जीबी · कॉल समाविष्ट', '1 GB per day · Calls included'), 249),
    ], tour(
      ['choices', t('दाम के पास दिन लिखे हैं। वैलिडिटी यानी प्लान कितने दिन चलेगा। हमें अट्ठाईस दिन चाहिए।', 'किमतीजवळ दिवस आहेत. व्हॅलिडिटी म्हणजे प्लॅन किती दिवस चालेल. आपल्याला अठ्ठावीस दिवस हवेत.', 'Validity tells you how long the plan lasts. Check the days beside the price. We need twenty-eight days.')],
      ['choices', t('रोज़ एक जीबी हर दिन मिलता है। कुल दो जीबी पूरे प्लान के लिए है।', 'रोज एक जीबी दर दिवशी मिळतो. एकूण दोन जीबी पूर्ण प्लॅनसाठी आहेत.', 'One GB per day renews daily. Two GB total has to last the whole plan.')],
      ['done', t('प्लान चुनकर रकम जाँचिए।', 'प्लॅन निवडून रक्कम तपासा.', 'Choose the plan, then check the amount.')]), check,
      t('ये अट्ठाईस दिन चलेगा। एक बार दाम भी देख लें।', 'हा अठ्ठावीस दिवस चालेल. किंमतही बघूया.', 'That covers four weeks. Let’s check the price.')),
  ], [
    ['number', 'mine', t('ये दो चार वाला नंबर है। पैसे दूसरे नंबर पर लग जाएँगे। चार दो चुनिए।', 'हा दोन चार असलेला नंबर आहे. दुसऱ्या नंबरवर रिचार्ज होईल. चार दोन निवडा.', 'That ends in two, four. It would recharge someone else’s phone. Look for four, two.')],
    ['plan', 'month', t('ये सात दिन का है। अट्ठाईस दिन वाला देखिए।', 'हा सात दिवसांचा आहे. अठ्ठावीस दिवसांचा पाहा.', 'This one only lasts seven days. Look for twenty-eight days.')],
  ], t('रिचार्ज का अभ्यास पूरा हुआ। असली रिचार्ज में दोबारा पैसे देने से पहले संदेश देखिए।', 'रिचार्जचा सराव झाला. पुन्हा पैसे देण्याआधी संदेश पाहा.', 'Practice recharge complete. On a real recharge check for confirmation before trying to pay again.'));

function printedBill(l: keyof Text) {
  const provider = t('किरण बिजली', 'किरण वीज', bill.provider)[l];
  const due = t('31 दिसंबर', '31 डिसेंबर', bill.due_date)[l];
  return [
    provider + ' · ' + home[l],
    localized(labels['Consumer number'])[l] + ' ' + bill.consumer_number,
    localized(labels['Amount due'])[l] + ' ₹' + bill.amount_due,
    localized(labels['Due date'])[l] + ' ' + due,
  ].join('\n');
}

const sampleBill = {
  label: t('अभ्यास का बिल', 'सरावाचं बिल', 'Sample bill'),
  value: across(printedBill),
};

export const electricity = lesson('electricity', powerName, power, { total: bill.amount_due, priceField: 'period', payeeField: 'provider' },
  t('किरण बिजली का घर का दिसंबर बिल भरिए। ग्राहक 81, रकम ₹640।', 'किरण वीजचं घरचं डिसेंबरचं बिल भरा. ग्राहक 81, रक्कम ₹640.', 'Pay the December home bill for Kiran Power. Consumer 81 · ₹640.'), [
    choice('provider', powerName, t('बिजली कंपनी', 'वीज कंपनी', 'Electricity provider'), [
      option('kiran', power), option('other', t('उजाला बिजली', 'उजाला वीज', 'Ujala Power')),
    ], tour(
      ['slip', t('इस अभ्यास बिल के ऊपर कंपनी का नाम और नीचे ग्राहक नंबर है।', 'या सराव बिलावर वर कंपनीचं नाव आणि खाली ग्राहक क्रमांक आहे.', 'On the sample bill above, find the provider name and the consumer number just below it.')],
      ['choices', t('नीचे वही कंपनी चुनिए। यहाँ किरण बिजली है।', 'खाली तीच कंपनी निवडा. इथे किरण वीज आहे.', 'Match that name in the list below. This bill is from Kiran Power.')]), undefined,
      t('बिल पर भी किरण बिजली है। अब ग्राहक नंबर मिलाते हैं।', 'बिलावरही किरण वीज आहे. आता ग्राहक क्रमांक बघूया.', 'Kiran Power matches the bill. Now let’s check the consumer number.'), sampleBill),
    choice('consumer', power, t('सहेजे हुए ग्राहक', 'जतन केलेले ग्राहक', 'Saved consumers'), [
      option('work', office, t('ग्राहक 18', 'ग्राहक 18', 'Consumer 18')),
      option('home', home, t('ग्राहक 81', 'ग्राहक 81', 'Consumer 81')),
    ], at(t('ग्राहक नंबर से सही घर का बिल मिलता है। अभ्यास बिल का इक्यासी मिलाकर घर चुनिए।', 'ग्राहक क्रमांकावरून घराचं बिल मिळतं. सराव बिलावरचा एक्याऐंशी तपासून घर निवडा.', 'The consumer number identifies the connection. Match eighty-one on the sample bill to Home.'), 'choices'),
      t('बिल देखिए', 'बिल पाहा', 'Fetch bill'),
      t('इक्यासी, यही तो घर का नंबर है। अब बिल देख लें।', 'एक्याऐंशी, हाच घरचा क्रमांक आहे. आता बिल बघूया.', 'Yes, that’s our home connection. Let’s pull up the bill.'), sampleBill),
    choice('period', power, t('बिल का महीना', 'बिलाचा महिना', 'Billing month'), [
      option('nov', t('नवंबर · ₹580', 'नोव्हेंबर · ₹580', 'November · ₹580'), t('भरा हुआ', 'भरले आहे', 'Already paid'), 580),
      option('dec', t('दिसंबर · ₹640', 'डिसेंबर · ₹640', 'December · ₹640'), t('बाकी · 31 दिसंबर तक', 'बाकी · 31 डिसेंबरपर्यंत', 'Due by 31 December'), 640),
    ], tour(
      ['slip', t('ऊपर घर और ग्राहक नंबर मिलाइए।', 'वर घर आणि ग्राहक क्रमांक तपासा.', 'Check the home connection and consumer number above.')],
      ['choices', t('हर बिल के पास महीना और रकम है। नवंबर का भर चुके हैं। दिसंबर का छह सौ चालीस रुपये बाकी है।', 'महिना आणि रक्कम पाहा. नोव्हेंबरचं भरलंय. डिसेंबरचे सहाशे चाळीस रुपये बाकी आहेत.', 'Check each month and amount. November is already paid. December still has six hundred and forty rupees due.')],
      ['done', t('आखिरी तारीख इकतीस दिसंबर है। बाकी वाला बिल चुनकर रकम जाँचिए।', 'शेवटची तारीख एकतीस डिसेंबर आहे. बाकी बिल निवडून रक्कम तपासा.', 'The due date is the thirty-first of December. Choose the unpaid bill, then check the amount.')]), check,
      t('दिसंबर का बिल है। अब रकम मिला लें।', 'डिसेंबरचं बिल आहे. आता रक्कम बघूया.', 'That’s December. Let’s check the amount before we go on.'), sampleBill),
  ], [
    ['provider','kiran',t('कंपनी अलग है। बिल के ऊपर किरण बिजली देखिए।','कंपनी वेगळी आहे. वर किरण वीज पाहा.','That’s another provider. Match Kiran Power on the bill.')],
    ['consumer','home',t('ये दफ़्तर का है। घर का ग्राहक नंबर इक्यासी है।','हे ऑफिसचं आहे. घरचा क्रमांक एक्याऐंशी आहे.','That’s the office connection. Home is consumer eighty-one.')],
    ['period','dec',t('नवंबर का बिल भर चुके हैं। दोबारा नहीं भरना है। दिसंबर चुनिए।','नोव्हेंबरचं बिल भरलंय. पुन्हा भरू नका. डिसेंबर निवडा.','November is already paid. Avoid paying twice. Select December.')],
  ], t('बिल भरने का अभ्यास हो गया। असली बिल की रसीद सँभालकर रखिए।','बिल भरण्याचा सराव झाला. खरं बिल भरल्यावर पावती जपून ठेवा.','Practice bill paid. When paying a real bill, keep the receipt.'));
