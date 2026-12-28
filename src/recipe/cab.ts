import { at, words as t } from '@/recipe/pay-home';
import { checkout, choice, option, rule } from '@/recipe/purchases';
import { merchantPay } from '@/recipe/shopping';
import type { Recipe } from '@/recipe/types';

export const cabTitle = t('कैब बुक करें', 'कॅब बुक करा', 'Book a cab');
const name = t('चलो सवारी', 'चला सवारी', 'Chalo Savaari');
const gate = t('गुलाब अपार्टमेंट · मेन गेट', 'गुलाब अपार्टमेंट · मुख्य गेट', 'Gulab Apartments · Main Gate');
const station = t('नयन रेलवे स्टेशन', 'नयन रेल्वे स्टेशन', 'Nayan Railway Station');
const budget = t('₹250 तक · सफ़र के बाद यूपीआई', '₹250 पर्यंत · प्रवासानंतर यूपीआय', 'Up to ₹250 · UPI after the ride');
const pickup = t('कहाँ से?', 'कुठून?', 'Pick-up');
const drop = t('कहाँ जाना है?', 'कुठे जायचं?', 'Where to?');
const ride = t('सवारी चुनें', 'गाडी निवडा', 'Choose a ride');
const method = t('भुगतान कैसे करेंगे?', 'पैसे कसे देणार?', 'Payment method');
const book = t('कैब बुक करें', 'कॅब बुक करा', 'Confirm booking');
const goal = {
  short: budget, facts: [{ label: pickup, value: gate }, { label: drop, value: station }, { label: ride, value: budget }],
  wants: { pickup: 'main', destination: 'rail', ride: 'mini', method: 'upi', car: '42' },
  line: t('चलिए, मेन गेट से नयन रेलवे स्टेशन के लिए कैब बुक करें। ढाई सौ रुपये तक। पैसे सफ़र के बाद देंगे।',
    'चला, मुख्य गेटपासून नयन रेल्वे स्टेशनपर्यंत कॅब बुक करूया. अडीचशे रुपयांपर्यंत. पैसे प्रवासानंतर देऊया.',
    'Let’s book a cab from the main gate to Nayan Railway Station. Up to two hundred and fifty rupees, and we’ll pay after the ride.'),
};
const finish = at(t('स्टेशन भी पहुँच गए और किराया भी दे दिया। ये बस अभ्यास था।', 'स्टेशनला पोहोचलो आणि भाडंही दिलं. हा फक्त सराव होता.', 'We’ve reached the station and paid the fare. This was just practice.'), 'tick');
const rideRule = rule('ride', t('किराया और आने का समय, दोनों देख लीजिए।', 'भाडं आणि येण्याची वेळ दोन्ही पाहा.', 'Have another look at the fare and the pick-up time.'));
const rules = [
  rule('destination', t('ये बस अड्डा है। हमें रेलवे स्टेशन जाना है।', 'हे बस स्थानक आहे. आपल्याला रेल्वे स्टेशनला जायचं आहे.', 'That’s the bus stand. We’re going to the railway station.')),
  rule('pickup', t('गाड़ी पीछे आ जाएगी। हम तो मेन गेट पर हैं।', 'गाडी मागे येईल. आपण मुख्य गेटपाशी आहोत.', 'The car would go round the back. We’re waiting at the main gate.')),
  rule('method', t('नकद में ड्राइवर को पैसे देंगे। आज यूपीआई चुन लेते हैं।', 'रोख निवडल्यास चालकाला पैसे द्यावे लागतील. आज यूपीआय निवडूया.', 'Cash means paying the driver directly. Let’s choose UPI today.')),
  rule('car', t('गाड़ी का नंबर अलग है। आराम से एक बार फिर मिला लीजिए।', 'गाडीचा नंबर वेगळा आहे. सावकाश पुन्हा पाहा.', 'That number is different. Take a moment to match the number on the car.')),
];
const ready = t('सफ़र पूरा · किराया दें', 'प्रवास पूर्ण · भाडं द्या', 'Ride complete · Pay fare');
export const cab: Recipe = {
  id: 'cab', appName: name, picture: 'cab', route: { from: gate, to: station },
  purchase: { total: 180, priceField: 'ride' }, goal,
  steps: [
    choice('destination', name, drop, [option('bus', t('नयन बस अड्डा', 'नयन बस स्थानक', 'Nayan Bus Stand')), option('rail', station)],
      at(t('पहले जहाँ जाना है वो चुनिए। नयन रेलवे स्टेशन।', 'आधी कुठे जायचं ते निवडा. नयन रेल्वे स्टेशन.', 'First, where are we going? Let’s find Nayan Railway Station.'), 'choices'), t('पिकअप चुनें', 'पिकअप निवडा', 'Choose pickup')),
    choice('pickup', name, pickup, [option('main', gate), option('back', t('गुलाब अपार्टमेंट · पिछला गेट', 'गुलाब अपार्टमेंट · मागचं गेट', 'Gulab Apartments · Back Gate'))],
      at(t('यहीं गाड़ी आएगी। मेन गेट दिख रहा है?', 'इथे गाडी येईल. मुख्य गेट दिसतंय?', 'This is where the car will meet us. Can you see the main gate?'), 'choices'), t('गाड़ियाँ देखें', 'गाड्या पाहा', 'See rides')),
    choice('ride', name, ride, [
      option('mini', t('मिनी · ₹180', 'मिनी · ₹180', 'Mini · ₹180'), t('8 मिनट', '8 मिनिटं', '8 min away'), 180),
      option('sedan', t('सेडान · ₹230', 'सेडान · ₹230', 'Sedan · ₹230'), t('4 मिनट', '4 मिनिटं', '4 min away'), 230),
      option('large', t('बड़ी गाड़ी · ₹310', 'मोठी गाडी · ₹310', 'Large · ₹310'), t('3 मिनट', '3 मिनिटं', '3 min away'), 310),
    ], at(t('हर गाड़ी के साथ किराया और कितनी देर में आएगी, दोनों लिखे हैं।', 'प्रत्येक गाडीचं भाडं आणि ती किती वेळात येईल हे दिसतंय.', 'Each car shows the fare and how long it’ll take to reach us.'), 'choices'), t('भुगतान का तरीका', 'पैसे देण्याची पद्धत', 'Payment options')),
    choice('method', name, method, [option('upi', t('यूपीआई · सफ़र के बाद', 'यूपीआय · प्रवासानंतर', 'UPI · After ride')), option('cash', t('नकद', 'रोख', 'Cash'))],
      at(t('अभी बस यूपीआई चुनेंगे। पैसे स्टेशन पहुँचकर देंगे।', 'आत्ता फक्त यूपीआय निवडू. स्टेशनला पोहोचल्यावर पैसे देऊ.', 'We’ll choose UPI now. We’ll pay once we reach the station.'), 'choices'), book),
    choice('car', t('कैब आ गई', 'गाडी आली', 'Your cab has arrived'), t('सफ़ेद गाड़ी · 4242', 'पांढरी गाडी · 4242', 'White car · 4242'),
      [option('24', t('सफ़ेद · 4224', 'पांढरी · 4224', 'White · 4224')), option('42', t('सफ़ेद · 4242', 'पांढरी · 4242', 'White · 4242'))],
      at(t('बैठने से पहले गाड़ी का नंबर मिला लीजिए।', 'बसण्याआधी गाडीचा नंबर तपासा.', 'Before we get in, let’s match the car number.'), 'choices'),
      t('सफ़र पूरा करें', 'प्रवास पूर्ण करा', 'Finish practice ride')),
    { ...merchantPay, title: ready }, ...checkout,
    { id: 'receipt', kind: 'receipt', title: station, hint: finish, guidance: { welcome: [finish] } },
  ],
  rules: [...rules, { ...rideRule, check: { kind: 'allowed', values: ['mini', 'sedan'] } }],
  variations: [
    { id: 'plain', initial: {} },
    { id: 'back-gate', initial: { pickup: 'back' } },
    { id: 'soon', initial: {}, rules: [...rules, rideRule], goal: {
      ...goal, short: t('₹250 तक · 5 मिनट में · यूपीआई', '₹250 पर्यंत · 5 मिनिटांत · यूपीआय', 'Up to ₹250 · Within 5 min · UPI'), wants: { ...goal.wants, ride: 'sedan' },
      facts: [...goal.facts, { label: pickup, value: t('5 मिनट के अंदर', '5 मिनिटांत', 'Within 5 minutes') }],
    } },
  ],
};
