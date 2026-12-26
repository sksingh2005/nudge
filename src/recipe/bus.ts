import type { DateRef, Recipe } from '@/recipe/types';

const saturday: DateRef = { weekday: 6 };

/** Every bus here is invented, and every one meets the goal. Only the date can go wrong so far. */
export const bus: Recipe = {
  id: 'bus',
  appName: { hi: 'चलो बस', mr: 'चलो बस', en: 'Chalo Bus' },
  picture: 'bus',
  route: {
    from: { hi: 'लखनऊ', mr: 'लखनऊ', en: 'Lucknow' },
    to: { hi: 'रामपुर', mr: 'रामपूर', en: 'Rampur' },
  },
  goal: {
    wants: { date: saturday },
    short: {
      hi: 'लखनऊ से रामपुर, {date}',
      mr: 'लखनऊ ते रामपूर, {date}',
      en: 'Lucknow to Rampur, {date}',
    },
    line: {
      hi: 'हमें {date} को लखनऊ से रामपुर जाना है। पहले तारीख चुनिए।',
      mr: 'आपल्याला {date} या दिवशी लखनऊहून रामपूरला जायचं आहे. आधी तारीख निवडा.',
      en: 'We need to go from Lucknow to Rampur on {date}. First, choose the date.',
      spoken: {
        hi: 'हमें शनिवार को लखनऊ से रामपुर जाना है। पहले तारीख चुनिए।',
        mr: 'आपल्याला शनिवारी लखनऊहून रामपूरला जायचं आहे. आधी तारीख निवडा.',
      },
    },
    facts: [
      {
        label: { hi: 'कहाँ जाना है', mr: 'कुठे जायचं आहे', en: 'Where' },
        value: { hi: 'लखनऊ से रामपुर', mr: 'लखनऊ ते रामपूर', en: 'Lucknow to Rampur' },
      },
      {
        label: { hi: 'किस दिन', mr: 'कोणत्या दिवशी', en: 'Which day' },
        value: { hi: '{date}', mr: '{date}', en: '{date}' },
      },
      {
        label: { hi: 'कौन-सी सीट', mr: 'कोणती सीट', en: 'Which seat' },
        value: {
          hi: 'कोई भी एक, खिड़की वाली हो तो अच्छा',
          mr: 'कोणतीही एक, खिडकीजवळ असेल तर छान',
          en: 'Any one, by the window if you can',
        },
      },
    ],
  },
  steps: [
    {
      id: 'date',
      kind: 'date',
      field: 'date',
      // Enough to reach the day after next Saturday, and to feel like a real calendar.
      days: 30,
      title: { hi: 'चलो बस', mr: 'चलो बस', en: 'Chalo Bus' },
      search: { hi: 'बसें खोजिए', mr: 'बस शोधा', en: 'Search buses' },
      guidance: {
        today: [{
          hi: 'आज की तारीख पहले से चुनी है। चलिए, तारीखें खिसकाकर अपना शनिवार ढूँढते हैं।',
          mr: 'आजची तारीख आधीच निवडली आहे. चला, तारखा सरकवून आपला शनिवार शोधूया.',
          en: "Today is already selected. Let's slide the dates to find our Saturday.",
        }],
        welcome: [
          {
            hi: 'चलिए, शनिवार को रामपुर चलते हैं। कैलेंडर खोलकर सबसे ऊपर लिखी तारीख चुनिए।',
            mr: 'चला, शनिवारी रामपूरला जाऊया. कॅलेंडर उघडून सगळ्यात वर लिहिलेली तारीख निवडा.',
            en: "Let's go to Rampur on Saturday. Open the calendar and choose the date at the top.",
          },
          {
            hi: 'शनिवार की बस देखनी है ना? तारीखें खिसकाइए या कैलेंडर खोलिए।',
            mr: 'शनिवारची बस बघायची आहे ना? तारखा सरकवा किंवा कॅलेंडर उघडा.',
            en: 'Looking for a Saturday bus? Slide the dates or open the calendar.',
          },
        ],
        calendar: [{
          hi: 'पहले महीना देख लीजिए। बदलना हो तो बगल का तीर दबाइए।',
          mr: 'आधी महिना बघा. बदलायचा असेल तर बाजूचा बाण दाबा.',
          en: 'Check the month first. Tap the arrow beside it to change months.',
        }],
        right: [
          {
            hi: 'हाँ, इसी शनिवार को जाना है। अब बसें खोजिए दबाइए।',
            mr: 'हो, याच शनिवारी जायचंय. आता बस शोधा दाबा.',
            en: "Yes, that's our Saturday. Now tap Search buses.",
          },
          {
            hi: 'बस, शनिवार चुन लिया आपने। चलिए, नीचे बसें खोजिए दबाते हैं।',
            mr: 'झालं, शनिवार निवडलात तुम्ही. चला, खाली बस शोधा दाबूया.',
            en: "You've picked Saturday. Let's tap Search buses below.",
          },
        ],
        stuck: [{
          hi: 'आराम से, कोई जल्दी नहीं। सबसे ऊपर तारीख और महीना लिखा है, एक बार देख लीजिए।',
          mr: 'सावकाश, घाई नाही. सगळ्यात वर तारीख आणि महिना लिहिला आहे, एकदा बघा.',
          en: 'Take your time. Look at the date and month at the top.',
        }],
        show: [{
          hi: 'चलिए, शनिवार ढूँढते हैं। पीला घेरा देखिए, वहीं दबाइए।',
          mr: 'चला, शनिवार शोधूया. पिवळी चौकट दिसतेय, तिथे दाबा.',
          en: "Let's find Saturday. Tap inside the yellow ring.",
        }],
      },
      hint: {
        hi: 'शनिवार की तारीख चुनने के लिए तारीखें खिसकाइए या कैलेंडर खोलिए।',
        mr: 'शनिवारची तारीख निवडण्यासाठी तारखा सरकवा किंवा कॅलेंडर उघडा.',
        en: 'Slide the dates or open the calendar to choose our Saturday.',
      },
    },
    {
      id: 'bus',
      kind: 'trip',
      field: 'bus',
      title: { hi: 'बस चुनिए', mr: 'बस निवडा', en: 'Choose a bus' },
      hint: {
        hi: 'समय और दाम देखकर कोई भी एक बस दबाइए।',
        mr: 'वेळ आणि भाडं पाहून कोणतीही एक बस दाबा.',
        en: 'Look at the times and prices, and tap any one bus.',
      },
      trips: [
        {
          id: 'sooraj',
          name: { hi: 'सूरज किरण बस', mr: 'सूरज किरण बस', en: 'Sooraj Kiran Bus' },
          detail: { hi: 'एसी, बैठने वाली', mr: 'एसी, बसण्याची', en: 'AC, seater' },
          departs: '07:30',
          arrives: '13:45',
          duration: { hi: '6 घंटे 15 मिनट', mr: '6 तास 15 मिनिटे', en: '6 h 15 min' },
          priceInr: 480,
          available: true,
        },
        {
          id: 'neela',
          name: { hi: 'नीला तारा बस', mr: 'नीळा तारा बस', en: 'Neela Tara Bus' },
          detail: { hi: 'बिना एसी, बैठने वाली', mr: 'विना एसी, बसण्याची', en: 'Non-AC, seater' },
          departs: '09:00',
          arrives: '15:30',
          duration: { hi: '6 घंटे 30 मिनट', mr: '6 तास 30 मिनिटे', en: '6 h 30 min' },
          priceInr: 390,
          available: true,
        },
        {
          id: 'hari',
          name: { hi: 'हरी पत्ती बस', mr: 'हिरवं पान बस', en: 'Hari Patti Bus' },
          detail: { hi: 'एसी, बैठने वाली', mr: 'एसी, बसण्याची', en: 'AC, seater' },
          departs: '11:15',
          arrives: '17:15',
          duration: { hi: '6 घंटे', mr: '6 तास', en: '6 h' },
          priceInr: 450,
          available: false,
        },
      ],
    },
    {
      id: 'seat',
      kind: 'seat',
      field: 'seat',
      rows: 7,
      taken: [1, 2, 6, 7, 12, 13, 14, 19, 24, 27],
      title: { hi: 'सीट चुनिए', mr: 'सीट निवडा', en: 'Choose a seat' },
      hint: {
        hi: 'सफ़ेद वाली सीट खाली है। उनमें से कोई भी एक दबाइए।',
        mr: 'पांढरी सीट रिकामी आहे. त्यातली कोणतीही एक दाबा.',
        en: 'The white seats are free. Tap any one of them.',
      },
    },
    {
      id: 'review',
      kind: 'review',
      title: { hi: 'एक बार देख लीजिए', mr: 'एकदा पाहून घ्या', en: 'Check your booking' },
      hint: {
        hi: 'एक बार सब पढ़ लीजिए। सही हो तो नीचे पैसे देने वाला बटन दबाइए।',
        mr: 'एकदा सगळं वाचा. बरोबर असेल तर खाली पैसे देण्याचं बटण दाबा.',
        en: 'Read it all once. If it is right, tap the button to pay at the bottom.',
      },
    },
    {
      id: 'ticket',
      kind: 'ticket',
      title: { hi: 'टिकट बन गया', mr: 'तिकीट तयार झालं', en: 'Your ticket is ready' },
      hint: {
        hi: 'आपका टिकट बन गया है। चाहें तो नीचे से एक बार और अभ्यास कीजिए।',
        mr: 'तुमचं तिकीट तयार आहे. हवं तर खालून आणखी एकदा सराव करा.',
        en: 'Your ticket is ready. You can practise once more from the button below.',
      },
    },
  ],
  rules: [
    {
      mistakeId: 'wrong-date',
      field: 'date',
      lines: {
        first: {
          hi: 'अच्छा, ये दूसरी तारीख है। शनिवार के लिए पीले घेरे में दबाइए।',
          mr: 'ही दुसरी तारीख आहे. शनिवारसाठी पिवळ्या चौकटीत दाबा.',
          en: "That's a different date. Tap inside the yellow ring for our Saturday.",
        },
        again: {
          hi: 'कोई बात नहीं, तारीख बदल लेते हैं। पीला घेरा देखिए, वहाँ दबाइए।',
          mr: 'हरकत नाही, तारीख बदलूया. पिवळी चौकट बघा, तिथे दाबा.',
          en: "That's all right, let's change the date. Tap inside the yellow ring.",
        },
        selfCorrected: {
          hi: 'आपने खुद ही शनिवार ढूँढ लिया। अब बसें खोजिए दबाइए।',
          mr: 'तुम्ही स्वतःच शनिवार शोधलात. आता बस शोधा दाबा.',
          en: 'You found Saturday yourself. Now tap Search buses.',
        },
        finishRight: {
          hi: 'आपने तारीख ध्यान से चुनी। टिकट सही दिन का है।',
          mr: 'तुम्ही तारीख लक्ष देऊन निवडलीत. तिकीट योग्य दिवसाचं आहे.',
          en: 'You chose the date with care. The ticket is for the right day.',
        },
        finishFixed: {
          hi: 'आपने तारीख बदलकर ठीक कर ली। टिकट सही दिन का है।',
          mr: 'तुम्ही तारीख बदलून बरोबर केलीत. तिकीट योग्य दिवसाचं आहे.',
          en: 'You changed the date and put it right. The ticket is for the right day.',
        },
      },
      whatIf: {
        hi: 'टिकट {chosen} का बन जाता। जाना {wanted} को है, तो {total} बेकार जा सकते थे।',
        mr: 'तिकीट {chosen} या दिवसाचं झालं असतं. जायचं {wanted} या दिवशी आहे, म्हणून {total} वाया जाऊ शकले असते.',
        en: 'The ticket would be for {chosen}. You need to go on {wanted}, so {total} could have been lost.',
      },
    },
  ],
  variations: [
    { id: 'plain', initial: { date: 0 } },
    // The day after the right one is already chosen, as real apps often do.
    { id: 'bus-date', initial: { date: { ...saturday, plusDays: 1 } } },
  ],
};
