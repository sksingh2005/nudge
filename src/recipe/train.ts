import type { Recipe, Text } from '@/recipe/types';

const text = (en: string, hi: string, mr: string): Text => ({ en, hi, mr });
const from = text('Lucknow', 'लखनऊ', 'लखनऊ');
const to = text('Rampur', 'रामपुर', 'रामपूर');
const sleeper = text('Sleeper', 'स्लीपर', 'स्लीपर');
const ac = text('AC 3 tier', 'एसी थ्री टियर', 'एसी थ्री टियर');
const sunita = text('Sunita Devi', 'सुनीता देवी', 'सुनीता देवी');
const search = text('Search trains', 'ट्रेनें खोजिए', 'ट्रेन शोधा');
const dateHint = text(
  'Choose this coming Saturday. | You can use the dates in the row or open the calendar.',
  'इस बार का शनिवार चुनिए। | तारीख नीचे दिख रही है या कैलेंडर खोलकर चुन सकते हैं।',
  'येणारा शनिवार निवडा. | खाली दिलेल्या तारखांमधून किंवा कॅलेंडरमधून निवडा.',
);
const rightDate = text(
  'That’s the Saturday we need. | Tap Search trains to see the trains for that day.',
  'इस बार का शनिवार मिल गया। | अब नीचे ट्रेनें खोजिए दबाइए।',
  'येणारा शनिवार निवडला. | आता खाली ट्रेन शोधा दाबा.',
);
const trainHint = text(
  'Look for Sleeper with seats available. | WL means waiting list. A berth is not confirmed yet.',
  'स्लीपर में जगह उपलब्ध है या नहीं, देखिए। | डब्ल्यू एल का मतलब वेटिंग लिस्ट है। बर्थ अभी पक्की नहीं है।',
  'स्लीपरमध्ये जागा उपलब्ध आहे का ते पाहा. | डब्ल्यू एल म्हणजे प्रतीक्षा यादी. बर्थ अजून निश्चित नाही.',
);
const trainRight = text(
  'You picked Sleeper with seats available. | Tap Choose passenger.',
  'आपने स्लीपर चुना, इसमें जगह उपलब्ध है। | अब यात्री चुनिए दबाइए।',
  'तुम्ही स्लीपर निवडले, त्यात जागा उपलब्ध आहे. | आता प्रवासी निवडा दाबा.',
);
const passengerHint = text(
  'Look for Sunita Devi in the saved passenger list. | Choose her name, then review the journey.',
  'सेव किए यात्रियों में सुनीता देवी का नाम ढूँढिए। | नाम चुनकर यात्रा की जानकारी देखिए।',
  'जतन केलेल्या प्रवाशांत सुनीता देवी शोधा. | नाव निवडून प्रवासाची माहिती तपासा.',
);
const passengerRight = text(
  'Sunita Devi is selected. | Tap Review journey to check the ticket details.',
  'सुनीता देवी का नाम चुन लिया। | अब यात्रा जाँचिए दबाइए।',
  'सुनीता देवी यांचे नाव निवडले. | आता प्रवास तपासा दाबा.',
);
const finish = text(
  'You found an available Sleeper berth. | On a real ticket, check the passenger, date and booking status again.',
  'आपने स्लीपर में उपलब्ध बर्थ ढूँढ ली। | असली टिकट पर नाम, तारीख और बुकिंग की स्थिति फिर से देखिए।',
  'तुम्हाला स्लीपरमध्ये उपलब्ध बर्थ मिळाली. | खऱ्या तिकिटावर नाव, तारीख आणि बुकिंगची स्थिती पुन्हा तपासा.',
);

export const train: Recipe = {
  id: 'train',
  appName: text('Meri Rail', 'मेरी रेल', 'मेरी रेल'),
  picture: 'train',
  route: { from, to, fromCode: 'LKO', destinationField: 'station' },
  bookingFeeInr: 20,
  goal: {
    wants: { station: 'rampur', date: { weekday: 6 }, service: 'nahar-sl', passenger: 'sunita' },
    short: text('Lucknow → Rampur (UP) · {date} · Sunita Devi · Confirmed Sleeper · Up to ₹400',
      'लखनऊ से रामपुर (उत्तर प्रदेश) · {date} · सुनीता देवी · पक्का स्लीपर टिकट · ₹400 तक',
      'लखनऊ ते रामपूर (उत्तर प्रदेश) · {date} · सुनीता देवी · निश्चित स्लीपर तिकीट · ₹400 पर्यंत'),
    facts: [
      { label: text('Route', 'रास्ता', 'मार्ग'), value: text('Lucknow → Rampur, Uttar Pradesh', 'लखनऊ से रामपुर, उत्तर प्रदेश', 'लखनऊ ते रामपूर, उत्तर प्रदेश') },
      { label: text('Journey date', 'यात्रा की तारीख', 'प्रवासाची तारीख'), value: text('{date}', '{date}', '{date}') },
      { label: text('Passenger', 'यात्री', 'प्रवासी'), value: sunita },
      { label: text('Ticket', 'टिकट', 'तिकीट'), value: text('One confirmed Sleeper berth · Up to ₹400', 'एक पक्की स्लीपर बर्थ · ₹400 तक', 'एक निश्चित स्लीपर बर्थ · ₹400 पर्यंत') },
    ],
    line: text(
      'We’re going from Lucknow to Rampur, Uttar Pradesh, this Saturday. | Find Rampur in the station list first. We need one confirmed Sleeper berth for Sunita Devi, up to four hundred rupees.',
      'इस शनिवार लखनऊ से उत्तर प्रदेश के रामपुर जाना है। | पहले सूची में रामपुर ढूँढिए। सुनीता देवी के लिए चार सौ रुपये तक की एक पक्की स्लीपर बर्थ चाहिए।',
      'या शनिवारी लखनऊहून उत्तर प्रदेशातल्या रामपूरला जायचं आहे. | आधी यादीत रामपूर शोधा. सुनीता देवींसाठी चारशे रुपयांपर्यंत एक निश्चित स्लीपर बर्थ हवी आहे.',
    ),
  },
  steps: [
    {
      kind: 'choose', id: 'station', field: 'station',
      title: text('Destination station', 'गंतव्य स्टेशन', 'गंतव्य स्थानक'),
      label: text('Destination', 'कहाँ जाना है', 'कुठे जायचे'),
      search: text('Station name or code', 'स्टेशन का नाम या कोड', 'स्थानकाचे नाव किंवा कोड'),
      next: text('Choose date', 'तारीख चुनिए', 'तारीख निवडा'),
      options: [
        { id: 'rampur', label: to, detail: text('Uttar Pradesh', 'उत्तर प्रदेश', 'उत्तर प्रदेश'), code: 'RMU', aliases: ['रामपुर', 'रामपूर'] },
        { id: 'rampurhat', label: text('Rampur Hat', 'रामपुर हाट', 'रामपूर हाट'), detail: text('West Bengal', 'पश्चिम बंगाल', 'पश्चिम बंगाल'), code: 'RPH', aliases: ['rampurhat', 'रामपुर हाट', 'रामपूर हाट'] },
      ],
      hint: text('Look for Rampur in Uttar Pradesh. | Check the state below the station name.',
        'उत्तर प्रदेश वाला रामपुर ढूँढिए। | स्टेशन के नाम के नीचे राज्य लिखा है।',
        'उत्तर प्रदेशातलं रामपूर शोधा. | स्थानकाच्या नावाखाली राज्य दिलं आहे.'),
      guidance: {
        right: [text('Rampur, Uttar Pradesh, is selected. | Now tap Choose date.', 'उत्तर प्रदेश वाला रामपुर चुन लिया। | अब तारीख चुनिए दबाइए।', 'उत्तर प्रदेशातलं रामपूर निवडलं. | आता तारीख निवडा दाबा.')],
        stuck: [text('Both station names start with Rampur. | The state tells you which one to pick.', 'दोनों नाम रामपुर से शुरू होते हैं। | नीचे लिखा राज्य देखकर चुनिए।', 'दोन्ही नावांची सुरुवात रामपूरने होते. | खाली दिलेलं राज्य पाहून निवडा.')],
        show: [text('Choose Rampur in Uttar Pradesh, code R M U.', 'उत्तर प्रदेश का रामपुर चुनिए। उसका कोड आर एम यू है।', 'उत्तर प्रदेशातलं रामपूर निवडा. त्याचा कोड आर एम यू आहे.')],
      },
    },
    {
      kind: 'date', id: 'date', field: 'date', days: 30, search,
      title: text('Train search', 'ट्रेन की खोज', 'ट्रेन शोध'), hint: dateHint,
      guidance: {
        welcome: [dateHint],
        today: [text('The search starts with today selected. | Our journey is this coming Saturday. Choose it in the row or the calendar.',
          'खोज में आज की तारीख पहले से चुनी है। | हमें इस शनिवार जाना है। नीचे तारीखों में या कैलेंडर में शनिवार चुनिए।',
          'शोधामध्ये आजची तारीख आधीच निवडली आहे. | आपल्याला या शनिवारी जायचं आहे. खाली किंवा कॅलेंडरमध्ये शनिवार निवडा.')],
        calendar: [text('Check the month at the top. | If Saturday falls in the next month, tap the next arrow.',
          'ऊपर महीना देखिए। | शनिवार अगले महीने में हो तो आगे वाला तीर दबाइए।',
          'वरचा महिना पाहा. | शनिवार पुढच्या महिन्यात असेल तर पुढचा बाण दाबा.')],
        right: [rightDate], stuck: [dateHint],
        show: [text('Choose the marked Saturday, then search for trains.', 'घेरे वाला शनिवार चुनिए, फिर ट्रेनें खोजिए दबाइए।', 'खूण केलेला शनिवार निवडा, मग ट्रेन शोधा दाबा.')],
      },
    },
    {
      kind: 'rail', id: 'trains', field: 'service',
      title: text('Trains for your journey', 'यात्रा की ट्रेनें', 'प्रवासासाठी ट्रेन'),
      next: text('Choose passenger', 'यात्री चुनिए', 'प्रवासी निवडा'),
      hint: trainHint,
      guidance: { welcome: [trainHint], right: [trainRight], stuck: [trainHint], show: [text(
        'Try the highlighted Sleeper fare. | It has a berth available within the budget.',
        'घेरे वाला स्लीपर विकल्प देखिए। | उसमें बजट के अंदर बर्थ उपलब्ध है।',
        'खूण केलेला स्लीपर पर्याय पाहा. | त्यात बजेटमध्ये बर्थ उपलब्ध आहे.',
      )] },
      trains: [
        { name: text('Savera Mail', 'सवेरा मेल', 'सवेरा मेल'), number: '02141', departs: '06:40', arrives: '11:05', duration: text('4h 25m', '4 घंटे 25 मिनट', '4 तास 25 मिनिटे'), classes: [
          { id: 'savera-sl', code: 'SL', label: sleeper, priceInr: 280, seats: 18, coach: 'S3', berth: 36 },
          { id: 'savera-3a', code: '3A', label: ac, priceInr: 735, seats: 6, coach: 'B2', berth: 23 },
        ] },
        { name: text('Nahar Express', 'नहर एक्सप्रेस', 'नहर एक्सप्रेस'), number: '02157', departs: '10:20', arrives: '14:35', duration: text('4h 15m', '4 घंटे 15 मिनट', '4 तास 15 मिनिटे'), classes: [
          { id: 'nahar-sl', code: 'SL', label: sleeper, priceInr: 315, seats: 12, coach: 'S2', berth: 42 },
          { id: 'nahar-3a', code: '3A', label: ac, priceInr: 780, seats: 4, coach: 'B1', berth: 37 },
        ] },
      ],
    },
    {
      kind: 'choose', id: 'passenger', field: 'passenger',
      title: text('Passenger details', 'यात्री की जानकारी', 'प्रवाशाची माहिती'),
      label: text('Saved passengers', 'सेव किए यात्री', 'जतन केलेले प्रवासी'),
      next: text('Review journey', 'यात्रा जाँचिए', 'प्रवास तपासा'),
      options: [{ id: 'sunita', label: sunita }, { id: 'meena', label: text('Meena Joshi', 'मीना जोशी', 'मीना जोशी') }],
      hint: passengerHint,
      guidance: { welcome: [passengerHint], right: [passengerRight], stuck: [passengerHint], show: [passengerHint] },
    },
    {
      kind: 'review', id: 'review', title: text('Review journey', 'यात्रा जाँचिए', 'प्रवास तपासा'),
      hint: text('Check the station, date, class, availability and passenger. | The total includes the booking fee.',
        'स्टेशन, तारीख, क्लास, उपलब्धता और यात्री का नाम देख लीजिए। | कुल में बुकिंग शुल्क जुड़ा है।',
        'स्थानक, तारीख, वर्ग, उपलब्धता आणि प्रवाशाचं नाव पाहा. | एकूण रकमेत बुकिंग शुल्क आहे.'),
    },
    {
      kind: 'pay', id: 'pay', title: text('Payment', 'भुगतान', 'भरणा'),
      hint: text('The amount shown includes the booking fee. | Tap the payment button to make the practice payment.',
        'दिखाई गई रकम में बुकिंग शुल्क है। | अभ्यास का भुगतान करने के लिए नीचे वाला बटन दबाइए।',
        'दाखवलेल्या रकमेत बुकिंग शुल्क आहे. | सरावाचं पेमेंट करण्यासाठी खालचं बटण दाबा.'),
    },
    { kind: 'ticket', id: 'ticket', title: text('Ticket details', 'टिकट की जानकारी', 'तिकिटाची माहिती'), hint: finish },
  ],
  rules: [
    {
      mistakeId: 'train-date', field: 'date',
      whatIf: text('This ticket would be for {chosen}. You need {wanted}.', 'यह टिकट {chosen} का होता। आपको {wanted} जाना है।', 'हे तिकीट {chosen} साठी असतं. तुम्हाला {wanted} जायचं आहे.'),
      lines: {
        first: text('That is {weekday}. | The ticket only works for the selected day, so pick this coming Saturday.',
          'यह {weekday} है। | टिकट चुने हुए दिन के लिए ही होता है। इस बार का शनिवार चुनिए।',
          'हा {weekday} आहे. | तिकीट निवडलेल्या दिवसासाठीच असतं. येणारा शनिवार निवडा.'),
        today: text('It still shows today. | We need this coming Saturday. Pick the date in the ring.',
          'अभी आज की तारीख दिख रही है। | हमें इस बार का शनिवार चाहिए। घेरे वाली तारीख चुनिए।',
          'अजून आजची तारीख दिसतेय. | आपल्याला येणारा शनिवार हवा आहे. खूण केलेली तारीख निवडा.'),
        later: text('That’s a Saturday in a later week. | We need this coming Saturday.',
          'यह आगे के हफ़्ते का शनिवार है। | हमें इस बार का शनिवार चाहिए।',
          'हा नंतरच्या आठवड्यातला शनिवार आहे. | आपल्याला येणारा शनिवार हवा आहे.'),
        selfCorrected: rightDate,
        review: text('Take one more look at the date. | Tap Change beside it and choose this coming Saturday.',
          'तारीख एक बार फिर देख लेते हैं। | तारीख के पास बदलिए दबाकर इस बार का शनिवार चुनिए।',
          'तारीख पुन्हा एकदा पाहूया. | तारखेजवळ बदला दाबून येणारा शनिवार निवडा.'),
        consequence: text('That ticket would only work on the chosen date. | Go back to choose this coming Saturday.',
          'टिकट सिर्फ़ चुनी हुई तारीख पर चलता। | वापस जाकर इस बार का शनिवार चुनिए।',
          'तिकीट फक्त निवडलेल्या तारखेला चाललं असतं. | मागे जाऊन येणारा शनिवार निवडा.'),
        finishRight: finish,
        finishFixed: text('You changed the date to the Saturday you needed. | Check the date like that on your real ticket too.',
          'आपने तारीख बदलकर इस बार का शनिवार चुना। | असली टिकट पर भी ऐसे ही तारीख देखिए।',
          'तुम्ही तारीख बदलून येणारा शनिवार निवडला. | खऱ्या तिकिटावरही अशीच तारीख तपासा.'),
      },
    },
    {
      mistakeId: 'train-waitlist', field: 'service', check: { kind: 'rail-availability' },
      whatIf: text('This ticket would be waitlisted. Sunita Devi would have no confirmed berth.',
        'यह टिकट वेटिंग लिस्ट में होता। सुनीता देवी की बर्थ पक्की नहीं होती।',
        'हे तिकीट प्रतीक्षा यादीत असतं. सुनीता देवींची बर्थ निश्चित नसती.'),
      lines: {
        first: text('WL means waiting list. | This Sleeper fare does not give a confirmed berth yet. Try a Sleeper fare marked available.',
          'डब्ल्यू एल का मतलब वेटिंग लिस्ट है। | इस स्लीपर टिकट में बर्थ अभी पक्की नहीं है। उपलब्ध वाला स्लीपर चुनिए।',
          'डब्ल्यू एल म्हणजे प्रतीक्षा यादी. | या स्लीपर तिकिटात बर्थ अजून निश्चित नाही. उपलब्ध स्लीपर निवडा.'),
        selfCorrected: trainRight,
        review: text('This class is still waitlisted. | Tap Change beside Train and pick a Sleeper fare marked available.',
          'यह क्लास अभी वेटिंग लिस्ट में है। | ट्रेन के पास बदलिए दबाकर उपलब्ध स्लीपर चुनिए।',
          'हा वर्ग अजून प्रतीक्षा यादीत आहे. | ट्रेनजवळ बदला दाबून उपलब्ध स्लीपर निवडा.'),
        consequence: text('The ticket would be waitlisted, with no confirmed berth. | Go back and choose a Sleeper fare marked available.',
          'टिकट वेटिंग लिस्ट में होता, बर्थ पक्की नहीं होती। | वापस जाकर उपलब्ध स्लीपर चुनिए।',
          'तिकीट प्रतीक्षा यादीत असतं, बर्थ निश्चित नसती. | मागे जाऊन उपलब्ध स्लीपर निवडा.'),
        finishFixed: finish,
      },
    },
    {
      mistakeId: 'train-class', field: 'service', check: { kind: 'rail-class', code: 'SL', limitInr: 400 },
      whatIf: text('This class would cost {total}. The budget is ₹400 for Sleeper.', 'यह क्लास {total} की होती। स्लीपर के लिए बजट ₹400 है।', 'या वर्गाचे {total} लागले असते. स्लीपरसाठी बजेट ₹400 आहे.'),
      lines: {
        first: text('This is AC three tier and it costs more than four hundred rupees. | Choose a Sleeper fare with seats available.',
          'यह एसी थ्री टियर है, और इसका किराया चार सौ रुपये से ज़्यादा है। | उपलब्ध स्लीपर विकल्प चुनिए।',
          'हा एसी थ्री टियर आहे आणि भाडं चारशे रुपयांपेक्षा जास्त आहे. | उपलब्ध स्लीपर पर्याय निवडा.'),
        selfCorrected: trainRight,
        review: text('The selected class is over the budget. | Tap Change beside Train to pick an available Sleeper fare.',
          'इस क्लास का किराया बजट से ज़्यादा है। | ट्रेन के पास बदलिए दबाकर उपलब्ध स्लीपर चुनिए।',
          'या वर्गाचं भाडं बजेटपेक्षा जास्त आहे. | ट्रेनजवळ बदला दाबून उपलब्ध स्लीपर निवडा.'),
        consequence: text('This ticket would cost more than the budget. | Go back and choose an available Sleeper fare.',
          'इस टिकट का किराया बजट से ज़्यादा होता। | वापस जाकर उपलब्ध स्लीपर चुनिए।',
          'या तिकिटाचं भाडं बजेटपेक्षा जास्त झालं असतं. | मागे जाऊन उपलब्ध स्लीपर निवडा.'),
      },
    },
    {
      mistakeId: 'train-name', field: 'station',
      whatIf: text('This ticket would go to Rampur Hat, West Bengal. You need Rampur, Uttar Pradesh.',
        'यह टिकट पश्चिम बंगाल के रामपुर हाट का होता। आपको उत्तर प्रदेश के रामपुर जाना है।',
        'हे तिकीट पश्चिम बंगालमधल्या रामपूर हाटचं असतं. तुम्हाला उत्तर प्रदेशातल्या रामपूरला जायचं आहे.'),
      lines: {
        first: text('Rampur Hat is in West Bengal. | Choose Rampur, with Uttar Pradesh written underneath.',
          'रामपुर हाट पश्चिम बंगाल में है। | जिस रामपुर के नीचे उत्तर प्रदेश लिखा है, उसे चुनिए।',
          'रामपूर हाट पश्चिम बंगालमध्ये आहे. | ज्या रामपूरखाली उत्तर प्रदेश लिहिलं आहे ते निवडा.'),
        selfCorrected: text('You found Rampur in Uttar Pradesh. | Tap Choose date.', 'उत्तर प्रदेश वाला रामपुर मिल गया। | अब तारीख चुनिए दबाइए।', 'उत्तर प्रदेशातलं रामपूर सापडलं. | आता तारीख निवडा दाबा.'),
        review: text('Check the destination once more. | Tap Change beside Destination and look for Uttar Pradesh.',
          'गंतव्य फिर देख लीजिए। | कहाँ जाना है के पास बदलिए दबाकर उत्तर प्रदेश वाला स्टेशन चुनिए।',
          'गंतव्य पुन्हा पाहा. | कुठे जायचे याच्या बाजूला बदला दाबून उत्तर प्रदेशातलं स्थानक निवडा.'),
        consequence: text('The ticket would take you to a different state. | Go back and choose Rampur in Uttar Pradesh.',
          'टिकट दूसरे राज्य का होता। | वापस जाकर उत्तर प्रदेश वाला रामपुर चुनिए।',
          'हे तिकीट दुसऱ्या राज्याचं असतं. | मागे जाऊन उत्तर प्रदेशातलं रामपूर निवडा.'),
      },
    },
    {
      mistakeId: 'train-passenger', field: 'passenger',
      whatIf: text('The ticket would be in {chosen}’s name. It needs to be in {wanted}’s name.', 'टिकट {chosen} के नाम पर होता। टिकट {wanted} के नाम पर चाहिए।', 'तिकीट {chosen} यांच्या नावावर असतं. तिकीट {wanted} यांच्या नावावर हवं आहे.'),
      lines: {
        first: text('That is Meena Joshi. | This ticket is for Sunita Devi. Pick her name from the saved list.',
          'यह मीना जोशी हैं। | टिकट सुनीता देवी के लिए है। सूची से उनका नाम चुनिए।',
          'हे नाव मीना जोशी आहे. | तिकीट सुनीता देवींसाठी आहे. यादीतून त्यांचं नाव निवडा.'),
        selfCorrected: passengerRight,
        review: text('Check the passenger’s name once more. | Tap Change beside Saved passengers and choose Sunita Devi.',
          'यात्री का नाम फिर देख लीजिए। | सेव किए यात्री के पास बदलिए दबाकर सुनीता देवी चुनिए।',
          'प्रवाशाचं नाव पुन्हा पाहा. | जतन केलेले प्रवासी याच्या बाजूला बदला दाबून सुनीता देवी निवडा.'),
        consequence: text('This ticket would be in another passenger’s name. | Go back and choose Sunita Devi.',
          'यह टिकट किसी और यात्री के नाम होता। | वापस जाकर सुनीता देवी चुनिए।',
          'तिकीट दुसऱ्या प्रवाशाच्या नावावर असतं. | मागे जाऊन सुनीता देवी निवडा.'),
      },
    },
  ],
  variations: [
    { id: 'plain', initial: { date: 0 } },
    { id: 'train-date', initial: { date: { weekday: 6, plusDays: 1 } } },
    { id: 'train-waitlist', initial: { date: 0 }, railWaitlist: { choice: 'savera-sl', position: 24 } },
  ],
};
