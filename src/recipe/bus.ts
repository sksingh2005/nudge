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
      title: { hi: 'किस दिन जाना है?', mr: 'कोणत्या दिवशी जायचं?', en: 'Which day are you going?' },
    },
    {
      id: 'bus',
      kind: 'trip',
      field: 'bus',
      title: { hi: 'बस चुनिए', mr: 'बस निवडा', en: 'Choose a bus' },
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
    },
    {
      id: 'review',
      kind: 'review',
      title: { hi: 'एक बार देख लीजिए', mr: 'एकदा पाहून घ्या', en: 'Check your booking' },
    },
    {
      id: 'ticket',
      kind: 'ticket',
      title: { hi: 'टिकट बन गया', mr: 'तिकीट तयार झालं', en: 'Your ticket is ready' },
    },
  ],
  rules: [
    {
      mistakeId: 'wrong-date',
      field: 'date',
      lines: {
        first: {
          hi: 'आपने {chosen} चुना है। हमें {wanted} को जाना है। कोई बात नहीं, सही तारीख यहाँ दबाइए।',
          mr: 'तुम्ही {chosen} निवडला आहे. आपल्याला {wanted} या दिवशी जायचं आहे. काही हरकत नाही, योग्य तारीख इथे दाबा.',
          en: 'You chose {chosen}. We need to go on {wanted}. No problem, tap the right date here.',
          spoken: {
            hi: 'आपने दूसरी तारीख चुनी है। हमें शनिवार को जाना है। कोई बात नहीं, सही तारीख यहाँ दबाइए।',
            mr: 'तुम्ही दुसरी तारीख निवडली आहे. आपल्याला शनिवारी जायचं आहे. काही हरकत नाही, योग्य तारीख इथे दाबा.',
          },
        },
        again: {
          hi: 'इसे दूसरे तरीके से देखते हैं। ऊपर लिखा है, {wanted}। वही तारीख यहाँ है, जिस पर पीला घेरा है।',
          mr: 'हे वेगळ्या पद्धतीने पाहूया. वर लिहिलं आहे, {wanted}. तीच तारीख इथे आहे, पिवळ्या चौकटीत.',
          en: "Let's look at it another way. The top of the screen says {wanted}. That date is here, with the yellow ring.",
          spoken: {
            hi: 'इसे दूसरे तरीके से देखते हैं। ऊपर शनिवार लिखा है। वही तारीख यहाँ है, जिस पर पीला घेरा है।',
            mr: 'हे वेगळ्या पद्धतीने पाहूया. वर शनिवार लिहिलं आहे. तीच तारीख इथे आहे, पिवळ्या चौकटीत.',
          },
        },
        selfCorrected: {
          hi: 'आपने खुद पकड़ लिया। अब तारीख सही है।',
          mr: 'तुम्ही स्वतःच ओळखलंत. आता तारीख बरोबर आहे.',
          en: 'You caught that yourself. The date is right now.',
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
    { id: 'plain', initial: {} },
    // The day after the right one is already chosen, as real apps often do.
    { id: 'bus-date', initial: { date: { ...saturday, plusDays: 1 } } },
  ],
};
