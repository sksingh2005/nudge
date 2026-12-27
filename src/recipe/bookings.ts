import { at, words as t } from '@/recipe/pay-home';
import { checkout, choice, option, rule } from '@/recipe/purchases';
import { merchantPay, shop } from '@/recipe/shopping';
import type { Recipe, Step, Text } from '@/recipe/types';

export const doctorTitle = t('डॉक्टर की अपॉइंटमेंट', 'डॉक्टरांची वेळ घ्या', 'Book a doctor visit');
export const gasTitle = t('गैस सिलेंडर बुक करें', 'गॅस सिलिंडर बुक करा', 'Book an LPG refill');
const review = t('एक बार जाँच लें', 'एकदा तपासा', 'Review booking');
const confirmed = t('बुकिंग हो गई', 'बुकिंग झाली', 'Booking confirmed');
const me = t('अपने लिए', 'स्वतःसाठी', 'Myself');
const tomorrow = t('कल', 'उद्या', 'Tomorrow');
const morning = t('सुबह 10:30', 'सकाळी 10:30', '10:30 am');
const clinic = t('उजाला क्लिनिक', 'उजाला क्लिनिक', 'Ujala Clinic');
const doctor = t('डॉ. नीलम', 'डॉ. नीलम', 'Dr Neelam');
const agency = t('आँगन गैस', 'अंगण गॅस', 'Aangan Gas');
const home = t('घर · गुलाब अपार्टमेंट', 'घर · गुलाब अपार्टमेंट', 'Home · Gulab Apartments');
const domestic = t('घरेलू · 14.2 किलो', 'घरगुती · 14.2 किलो', 'Domestic · 14.2 kg');
const connection = t('कनेक्शन', 'जोडणी', 'Connection');
const day = t('दिन', 'दिवस', 'Day');
const time = t('समय', 'वेळ', 'Time');
const patient = t('किसके लिए?', 'कोणासाठी?', 'Patient');
const address = t('डिलीवरी का पता', 'वितरणाचा पत्ता', 'Delivery address');
const refill = t('एक सिलेंडर', 'एक सिलिंडर', 'One refill');
const booking = t('अभ्यास', 'सराव', 'Practice');

function finish(reviewText: Text, receiptText: Text): Step[] {
  const done = at(receiptText, 'tick');
  return [
    { id: 'review', kind: 'review', title: review, hint: reviewText },
    merchantPay, ...checkout,
    { id: 'receipt', kind: 'receipt', title: confirmed, hint: done, guidance: { welcome: [done] } },
  ];
}

const visit = t('डॉ. नीलम · कल सुबह 10:30 · ₹350', 'डॉ. नीलम · उद्या सकाळी 10:30 · ₹350', 'Dr Neelam · Tomorrow 10:30 am · ₹350');
export const appointment: Recipe = {
  id: 'doctor', picture: 'doctor', appName: clinic, route: { from: booking, to: clinic },
  purchase: { total: 350, priceField: 'doctor' },
  goal: {
    short: visit, facts: [{ label: patient, value: me }, { label: clinic, value: visit }],
    wants: { doctor: 'neelam', day: 'tomorrow', slot: 'morning', patient: 'self' },
    line: at(t('चलिए, अपने लिए कल सुबह साढ़े दस की अपॉइंटमेंट लें। पहले डॉक्टर नीलम का नाम देखिए।',
      'आपल्यासाठी उद्या सकाळी साडेदहाची वेळ घेऊया. आधी डॉक्टर नीलम यांचं नाव पाहा.',
      'Let’s book tomorrow at half past ten for you. First, look for Dr Neelam.'), 'choices'),
  },
  steps: [
    choice('doctor', clinic, doctorTitle, [
      option('neelam', doctor, t('क्लिनिक में · ₹350', 'दवाखान्यात · ₹350', 'In person · ₹350'), 350),
      option('neha', t('डॉ. नेहा', 'डॉ. नेहा', 'Dr Neha'), t('क्लिनिक में · ₹450', 'दवाखान्यात · ₹450', 'In person · ₹450'), 450),
    ], at(t('दोनों नाम मिलते हैं। हमें डॉक्टर नीलम से मिलना है।', 'नावं सारखी वाटतात. डॉक्टर नीलम निवडूया.', 'The names look similar. We want Dr Neelam.'), 'choices')),
    choice('day', doctorTitle, day, [option('tomorrow', tomorrow), option('later', t('परसों', 'परवा', 'Day after tomorrow'))],
      at(t('कल की तारीख चुन लीजिए। फिर खाली समय दिखेंगे।', 'उद्या निवडा. मग मोकळ्या वेळा दिसतील.', 'Choose tomorrow and we’ll see the available times.'), 'choices')),
    choice('slot', doctorTitle, time, [option('morning', morning), option('evening', t('शाम 5:30', 'सायंकाळी 5:30', '5:30 pm'))],
      at(t('सुबह और शाम दोनों समय हैं। हमें सुबह साढ़े दस चाहिए।', 'सकाळ आणि संध्याकाळ दोन्ही वेळा आहेत. सकाळी साडेदहा निवडा.', 'There’s a morning slot and an evening one. We want half past ten in the morning.'), 'choices')),
    choice('patient', clinic, patient, [option('self', me), option('family', t('परिवार के लिए', 'कुटुंबासाठी', 'Family member'))],
      at(t('ये अपॉइंटमेंट आपके लिए है। अपना नाम लिखने की ज़रूरत नहीं है।', 'ही वेळ तुमच्यासाठी आहे. नाव लिहायची गरज नाही.', 'This visit is for you. There’s no need to type your name.'), 'choices'), review),
    ...finish(t('डॉक्टर का नाम, दिन और समय मिला लीजिए। फीस साढ़े तीन सौ रुपये है। सही है तो आगे बढ़िए।',
      'डॉक्टरांचं नाव, दिवस आणि वेळ तपासा. फी साडेतीनशे रुपये आहे. बरोबर असेल तर पुढे जा.',
      'Check the doctor, day and time. The fee should be three hundred and fifty rupees. Take your time.'),
    t('देखिए, बुकिंग का समय यहीं है। ये अभ्यास था, असली अपॉइंटमेंट नहीं बनी है।',
      'वेळ इथेच दिसतेय. हा सराव होता. खरी वेळ घेतलेली नाही.',
      'There’s your time on the confirmation. This was practice. No real appointment was booked.')),
  ],
  rules: [
    rule('doctor', t('ये डॉक्टर नेहा हैं। डॉक्टर नीलम का नाम देखिए।', 'या डॉक्टर नेहा आहेत. डॉक्टर नीलम निवडा.', 'That’s Dr Neha. Look for Dr Neelam.')),
    rule('day', t('ये एक दिन आगे है। कल चुन लीजिए।', 'हा एक दिवस पुढचा आहे. उद्या निवडा.', 'That’s a day later. Let’s choose tomorrow.')),
    rule('slot', t('ये शाम का समय है। सुबह साढ़े दस देखिए।', 'ही संध्याकाळची वेळ आहे. सकाळी साडेदहा पाहा.', 'That’s the evening slot. Look for ten thirty in the morning.')),
    rule('patient', t('ये परिवार के लिए है। अपने लिए वाला चुनिए।', 'हे कुटुंबासाठी आहे. स्वतःसाठी निवडा.', 'That’s for a family member. Choose Myself for your own visit.')),
  ],
  variations: [{ id: 'plain', initial: {} }, { id: 'evening', initial: { slot: 'evening' } }, { id: 'family', initial: { patient: 'family' } }],
};

const gasGoal = t('घर · एक सिलेंडर · ₹850', 'घर · एक सिलिंडर · ₹850', 'Home · One refill · ₹850');
export const gas: Recipe = {
  id: 'gas', picture: 'gas', appName: agency, route: { from: booking, to: agency },
  purchase: { total: 850, priceField: 'refill' },
  goal: {
    short: gasGoal, facts: [{ label: connection, value: t('आखिर में 42', 'शेवटी 42', 'Ending in 42') },
      { label: refill, value: domestic }, { label: home, value: gasGoal }],
    wants: { connection: 'home', refill: 'one', address: 'home' },
    line: at(t('घर का एक सिलेंडर बुक करते हैं। पहले वो कनेक्शन देखिए जिसके आखिर में चार, दो है।',
      'घरचा एक सिलिंडर बुक करूया. आधी शेवटी चार, दोन असलेली जोडणी पाहा.',
      'Let’s book one refill for home. Look for the connection ending in four, two.'), 'choices'),
  },
  steps: [
    choice('connection', agency, connection, [option('other', t('पुराना · ••24', 'जुनी · ••24', 'Old · ••24')), option('home', t('घर · ••42', 'घर · ••42', 'Home · ••42'))],
      at(t('बस आखिरी दो अंक मिलाइए। चार, दो।', 'शेवटचे दोन अंक पाहा. चार, दोन.', 'Just match the last two digits. Four, two.'), 'choices')),
    choice('refill', agency, domestic, [option('one', t('एक · ₹850', 'एक · ₹850', 'One · ₹850'), domestic, 850),
      option('two', t('दो · ₹1,700', 'दोन · ₹1,700', 'Two · ₹1,700'), domestic, 1700)],
      at(t('एक सिलेंडर चाहिए। साथ में रकम भी देख लीजिए।', 'एक सिलिंडर हवा आहे. रक्कमही पाहा.', 'We need one refill. Have a look at the amount beside it.'), 'choices')),
    choice('address', agency, address, [option('home', home), option('old', t('पुराना घर · बाज़ार रोड', 'जुनं घर · बाजार रोड', 'Old home · Market Road'))],
      at(t('सिलेंडर इसी पते पर आएगा। गुलाब अपार्टमेंट देखिए।', 'सिलिंडर याच पत्त्यावर येईल. गुलाब अपार्टमेंट पाहा.', 'This is where the cylinder would arrive. Look for Gulab Apartments.'), 'choices')),
    choice('method', agency, shop.method, [option('upi', shop.online), option('cod', shop.cash)],
      at(t('चाहें तो अभी यूपीआई से दीजिए, या सिलेंडर आए तब नकद। जो ठीक लगे चुन लीजिए।',
        'आत्ता यूपीआयने किंवा सिलिंडर आल्यावर रोख. तुम्हाला सोयीचं ते निवडा.',
        'You can pay by UPI now or in cash when it arrives. Pick whichever suits you.'), 'choices'), review),
    ...finish(t('पता और रकम मिला लीजिए। भुगतान कब करना है, वो भी यहीं दिखेगा।',
      'पत्ता आणि रक्कम तपासा. पैसे कधी द्यायचे तेही इथे दिसेल.',
      'Check the address and total. You can also see when you’ll pay.'),
    t('बुकिंग हो गई। पर्ची पर भुगतान का तरीका देख लीजिए। ये सिर्फ़ अभ्यास था।',
      'बुकिंग झाली. पावतीवर पैसे कसे द्यायचे ते पाहा. हा फक्त सराव होता.',
      'There’s your booking. Check the payment method on the slip. This was only practice.')),
  ],
  rules: [
    rule('connection', t('ये पुराना कनेक्शन है। घर वाले के आखिर में चार, दो है।', 'ही जुनी जोडणी आहे. घरच्या जोडणीच्या शेवटी चार, दोन आहेत.', 'That’s the old connection. The home one ends in four, two.')),
    rule('refill', t('दो से रकम दुगुनी हो रही है। एक चुन लीजिए।', 'दोन घेतल्यास दुप्पट पैसे होतील. एक निवडा.', 'Two would double the bill. We only need one.')),
    rule('address', t('ये पुराना पता है। गुलाब अपार्टमेंट चुन लीजिए।', 'हा जुना पत्ता आहे. गुलाब अपार्टमेंट निवडा.', 'That’s the old address. Let’s choose Gulab Apartments.')),
  ],
  variations: [{ id: 'plain', initial: {} }, { id: 'old-address', initial: { address: 'old' } }, { id: 'double', initial: { refill: 'two' } }],
};
