import type { DateRef, Recipe } from '@/recipe/types';

const saturday: DateRef = { weekday: 6 };

/**
 * The companion's lines are spoken in beats, split by " | ". {name} is what the
 * learner asked to be called, and only a first beat may hold it.
 *
 * Every bus here is invented, and every one meets the goal. Only the date can go wrong so far.
 */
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
          hi: '{name}, चलिए, आज साथ में बस का टिकट बुक करते हैं। | ऊपर देखिए, लिखा है कहाँ से कहाँ जाना है। लखनऊ से रामपुर। | नीचे जाने की तारीख है। अभी आज की चुनी हुई है, पर हमें आने वाले शनिवार को जाना है। | तारीखें उँगली से खिसकाइए, और शनिवार ढूँढिए।',
          mr: '{name}, चला, आज आपण मिळून बसचं तिकीट काढूया. | वर बघा, कुठून कुठे जायचं ते लिहिलं आहे. लखनऊ ते रामपूर. | खाली जायची तारीख आहे. आत्ता आजची निवडलेली आहे, पण आपल्याला येत्या शनिवारी जायचं आहे. | तारखा बोटाने सरकवा, आणि शनिवार शोधा.',
          en: "{name}, let's book a bus ticket together today. | Look at the top. It says where we start and where we go: Lucknow to Rampur. | Below it is the travel date. Today is chosen now, but we need to go this coming Saturday. | Slide the dates with your finger and find Saturday.",
        }],
        welcome: [{
          hi: 'ऊपर जो तारीख लिखी है, वह हमारी है या बदलनी है, एक बार देखिए। | हमें आने वाले शनिवार को जाना है।',
          mr: 'वर जी तारीख लिहिली आहे, ती आपली आहे की बदलायची आहे, एकदा बघा. | आपल्याला येत्या शनिवारी जायचं आहे.',
          en: 'Look at the date at the top. Is it ours, or should we change it? | We need to go this coming Saturday.',
        }, {
          hi: 'तारीख यहीं से बदलती है। | खिसकाकर ढूँढिए, या बाईं तरफ़ वाला कैलेंडर खोल लीजिए। हमें शनिवार चाहिए।',
          mr: 'तारीख इथूनच बदलते. | सरकवून शोधा, किंवा डावीकडचं कॅलेंडर उघडा. आपल्याला शनिवार हवा आहे.',
          en: 'This is where we change the date. | Slide to find it, or open the calendar on the left. We want Saturday.',
        }],
        calendar: [{
          hi: 'यह पूरे महीने का कैलेंडर है। | ऊपर महीने का नाम है। बगल का तीर दबाने से महीना बदलता है। | शनिवार मिल जाए, तो उसी पर दबा दीजिए।',
          mr: 'हे पूर्ण महिन्याचं कॅलेंडर आहे. | वर महिन्याचं नाव आहे. बाजूचा बाण दाबला की महिना बदलतो. | शनिवार सापडला, की त्यावरच दाबा.',
          en: 'This is the calendar for the whole month. | The name of the month is at the top. The arrow beside it changes the month. | When you find Saturday, tap it.',
        }],
        right: [{
          hi: 'हाँ, यही वाला शनिवार! | टिकट लेते समय तारीख ऐसे ही देखनी होती है। | अब नीचे बसें खोजिए दबाइए। देखते हैं, उस दिन कौन-सी बसें हैं।',
          mr: 'हो, हाच शनिवार! | तिकीट काढताना तारीख अशीच बघायची असते. | आता खाली बस शोधा दाबा. बघूया, त्या दिवशी कोणत्या बस आहेत.',
          en: "Yes, that's our Saturday! | This is how we check the date whenever we book. | Now tap Search buses below, and we'll see which buses run that day.",
        }, {
          hi: 'बस, शनिवार हो गया। | अब बसें खोजिए दबाइए, तो उस दिन की बसें दिख जाएँगी।',
          mr: 'झालं, शनिवार निवडला. | आता बस शोधा दाबा, म्हणजे त्या दिवसाच्या बस दिसतील.',
          en: "There, Saturday is set. | Now tap Search buses to see that day's buses.",
        }],
        stuck: [{
          hi: 'आराम से, कोई जल्दी नहीं है। | हर तारीख के नीचे उसका दिन लिखा है। जहाँ शनि लिखा हो, वही देखना है।',
          mr: 'सावकाश, काही घाई नाही. | प्रत्येक तारखेखाली तिचा वार लिहिला आहे. जिथे शनि लिहिलं असेल, तेच बघायचं आहे.',
          en: 'Take your time, there is no hurry. | Each date has its day written under it. Look for Sat.',
        }],
        show: [{
          hi: 'चलिए, साथ में देखते हैं। | जिस तारीख पर पीला घेरा है, वही हमारा शनिवार है। उस पर दबाइए।',
          mr: 'चला, मिळून बघूया. | ज्या तारखेभोवती पिवळी चौकट आहे, तोच आपला शनिवार. त्यावर दाबा.',
          en: "Let's look together. | The date with the yellow ring is our Saturday. Tap it.",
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
      guidance: {
        welcome: [{
          hi: 'ये रहीं उस दिन की बसें। | बाईं तरफ़ समय है, कब चलेगी और कब पहुँचेगी। दाईं तरफ़ किराया है। | दोनों देखकर जो ठीक लगे, उस बस पर दबाइए।',
          mr: 'या बघा, त्या दिवसाच्या बस. | डावीकडे वेळ आहे, कधी सुटेल आणि कधी पोहोचेल. उजवीकडे भाडं आहे. | दोन्ही बघून जी बरी वाटेल, त्या बसवर दाबा.',
          en: 'Here are the buses for that day. | On the left is the time it leaves and the time it arrives. On the right is the fare. | Look at both, and tap the bus you like.',
        }, {
          hi: 'बसें यहीं हैं। | समय और किराया देखिए, और एक बस चुन लीजिए।',
          mr: 'बस इथेच आहेत. | वेळ आणि भाडं बघा, आणि एक बस निवडा.',
          en: 'The buses are here. | Look at the time and the fare, and choose one.',
        }],
        kept: [{
          hi: 'जो बस आपने चुनी थी, वह चुनी हुई ही है। | बदलनी हो तो दूसरी पर दबाइए, नहीं तो नीचे आगे बढ़िए दबाइए।',
          mr: 'तुम्ही निवडलेली बस तशीच आहे. | बदलायची असेल तर दुसरीवर दाबा, नाहीतर खाली पुढे जा दाबा.',
          en: 'The bus you chose is still chosen. | To change it, tap another one. If not, tap Continue below.',
        }],
        unavailable: [{
          hi: 'इस बस की सारी सीटें भर गई हैं, इसलिए यह नहीं चुनी जाएगी। | आपसे कुछ गलत नहीं हुआ। बाकी दोनों बसों में जगह है, उनमें से देखिए।',
          mr: 'या बसच्या सगळ्या सीट भरल्या आहेत, म्हणून ती निवडता येणार नाही. | तुमचं काही चुकलं नाही. बाकीच्या दोन्ही बसमध्ये जागा आहे, त्यातली बघा.',
          en: 'Every seat on this bus is taken, so it cannot be chosen. | You did nothing wrong. The other two buses have room, so look at those.',
        }],
        stuck: [{
          hi: 'सोच रहे हैं कौन-सी लें? दोनों ठीक हैं। | जल्दी पहुँचना हो तो पहली बस, और पैसे बचाने हों तो दूसरी।',
          mr: 'कोणती घ्यायची विचार करताय? दोन्ही चांगल्या आहेत. | लवकर पोहोचायचं असेल तर पहिली, आणि पैसे वाचवायचे असतील तर दुसरी.',
          en: 'Wondering which one to take? Both are fine. | Take the first to get there sooner, or the second to save money.',
        }],
      },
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
          says: {
            hi: 'यह सूरज किरण है। सुबह साढ़े सात बजे चलेगी। | एसी है, इसलिए किराया थोड़ा ज़्यादा है। ठीक लगे, तो नीचे आगे बढ़िए दबाइए।',
            mr: 'ही सूरज किरण. सकाळी साडेसातला सुटेल. | एसी आहे, म्हणून भाडं थोडं जास्त आहे. ठीक वाटली, तर खाली पुढे जा दाबा.',
            en: 'This is Sooraj Kiran. It leaves at half past seven in the morning. | It has AC, so the fare is a little higher. If you like it, tap Continue below.',
          },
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
          says: {
            hi: 'यह नीला तारा है। सुबह नौ बजे चलेगी। | एसी नहीं है, पर किराया सबसे कम है। ठीक लगे, तो नीचे आगे बढ़िए दबाइए।',
            mr: 'ही नीळा तारा. सकाळी नऊला सुटेल. | एसी नाही, पण भाडं सगळ्यात कमी आहे. ठीक वाटली, तर खाली पुढे जा दाबा.',
            en: 'This is Neela Tara. It leaves at nine in the morning. | There is no AC, but it has the lowest fare. If you like it, tap Continue below.',
          },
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
      says: {
        window: {
          hi: 'खिड़की वाली सीट! बाहर देखते हुए जाएँगे। | पसंद है, तो नीचे आगे बढ़िए दबाइए।',
          mr: 'खिडकीजवळची सीट! बाहेर बघत जाऊया. | आवडली, तर खाली पुढे जा दाबा.',
          en: 'A window seat! We can look outside all the way. | If you like it, tap Continue below.',
        },
        aisle: {
          hi: 'यह बीच के रास्ते वाली सीट है। उठना-बैठना आसान रहेगा। | खिड़की चाहिए तो किनारे वाली दबाइए, नहीं तो आगे बढ़िए दबाइए।',
          mr: 'ही मधल्या वाटेजवळची सीट आहे. उठणं-बसणं सोपं जाईल. | खिडकी हवी असेल तर कडेची दाबा, नाहीतर पुढे जा दाबा.',
          en: 'This seat is by the aisle, so getting up is easier. | For a window, tap one at the side. If not, tap Continue.',
        },
      },
      taken: [1, 2, 6, 7, 12, 13, 14, 19, 24, 27],
      title: { hi: 'सीट चुनिए', mr: 'सीट निवडा', en: 'Choose a seat' },
      guidance: {
        welcome: [{
          hi: 'अब बस अंदर से दिख रही है। सबसे ऊपर ड्राइवर बैठता है। | सफ़ेद सीटें खाली हैं। जिन पर लकीर है, वे भर चुकी हैं। | दोनों किनारों पर खिड़की है। जहाँ बैठना हो, उस सीट पर दबाइए।',
          mr: 'आता बस आतून दिसतेय. सगळ्यात वर ड्रायव्हर बसतो. | पांढऱ्या सीट रिकाम्या आहेत. ज्यांवर रेघ आहे, त्या भरल्या आहेत. | दोन्ही कडेला खिडकी आहे. जिथे बसायचं असेल, त्या सीटवर दाबा.',
          en: 'Now we see the bus from inside. The driver sits at the top. | White seats are free. The ones with a line through them are taken. | The windows are on both sides. Tap the seat where you want to sit.',
        }, {
          hi: 'सीट यहीं से चुनते हैं। | सफ़ेद वाली में से कोई एक दबाइए।',
          mr: 'सीट इथूनच निवडायची. | पांढऱ्या सीटमधली कोणतीही एक दाबा.',
          en: 'This is where we choose the seat. | Tap any one of the white ones.',
        }],
        kept: [{
          hi: 'सीट भी वही है, जो आपने चुनी थी। | ठीक लगे तो नीचे आगे बढ़िए दबाइए।',
          mr: 'सीटही तीच आहे, जी तुम्ही निवडली होती. | ठीक वाटली तर खाली पुढे जा दाबा.',
          en: 'Your seat is still the one you chose. | If you are happy with it, tap Continue below.',
        }],
        unavailable: [{
          hi: 'यह सीट किसी और ने ले ली है, इसलिए दब नहीं रही। | कोई बात नहीं, सफ़ेद वाली में से कोई और देखिए।',
          mr: 'ही सीट दुसऱ्या कोणीतरी घेतली आहे, म्हणून निवडली जात नाही. | काही हरकत नाही, पांढऱ्यांपैकी दुसरी बघा.',
          en: 'Someone else has this seat, so it cannot be chosen. | Never mind, look for another white one.',
        }],
        stuck: [{
          hi: 'जो सीट सफ़ेद है, वह खाली है। | कोई भी एक दबाकर देखिए। पसंद न आए, तो बदल सकते हैं।',
          mr: 'जी सीट पांढरी आहे, ती रिकामी आहे. | कोणतीही एक दाबून बघा. आवडली नाही, तर बदलता येते.',
          en: "A white seat is a free seat. | Try tapping any one. If you don't like it, you can change it.",
        }],
      },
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
      guidance: {
        welcome: [{
          hi: '{name}, यह सबसे ज़रूरी पन्ना है। पैसे देने से पहले यहीं सब देख लेते हैं। | तारीख, बस और सीट पढ़ लीजिए। कुछ बदलना हो, तो उसके सामने बदलिए लिखा है। | सब ठीक लगे, तो नीचे वाला बटन पैसे देने का है। यहाँ असली पैसे नहीं लगेंगे।',
          mr: '{name}, हे सगळ्यात महत्त्वाचं पान आहे. पैसे देण्याआधी इथेच सगळं बघून घेऊया. | तारीख, बस आणि सीट वाचून घ्या. काही बदलायचं असेल, तर त्यासमोर बदला लिहिलं आहे. | सगळं ठीक वाटलं, तर खालचं बटण पैसे देण्याचं आहे. इथे खरे पैसे लागणार नाहीत.',
          en: '{name}, this is the most important page. We check everything here before we pay. | Read the date, the bus and the seat. To change one, tap Change beside it. | If it all looks right, the button below is for paying. No real money is used here.',
        }, {
          hi: 'पैसे देने से पहले, एक बार फिर देख लेते हैं। | तारीख, बस, सीट। सब ठीक है, तो नीचे वाला बटन दबाइए।',
          mr: 'पैसे देण्याआधी, पुन्हा एकदा बघून घेऊया. | तारीख, बस, सीट. सगळं ठीक असेल, तर खालचं बटण दाबा.',
          en: "Let's look once more before we pay. | Date, bus, seat. If it is all right, tap the button below.",
        }],
        stuck: [{
          hi: 'सब पढ़ लिया हो, तो नीचे वाला बटन दबाइए। | असली ऐप में उस पर Pay लिखा होता है। यहाँ बस अभ्यास है।',
          mr: 'सगळं वाचून झालं असेल, तर खालचं बटण दाबा. | खऱ्या ॲपमध्ये त्यावर Pay लिहिलेलं असतं. इथे फक्त सराव आहे.',
          en: 'When you have read it all, tap the button below. | In a real app it says Pay. Here it is only practice.',
        }],
      },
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
          hi: 'देखिए, यह {weekday} है। हमें तो शनिवार को जाना है। | टिकट सिर्फ़ उसी दिन चलता है, जो उस पर लिखा हो। | बदलना आसान है। पीले घेरे वाली तारीख दबाइए।',
          mr: 'बघा, हा {weekday} आहे. आपल्याला तर शनिवारी जायचं आहे. | तिकीट फक्त त्यावर लिहिलेल्या दिवशीच चालतं. | बदलता येतं. पिवळ्या चौकटीतली तारीख दाबा.',
          en: 'Look, this is {weekday}. We need to go on Saturday. | A ticket works only on the day printed on it. | We can change it. Tap the date in the yellow ring.',
        },
        again: {
          hi: 'अभी {weekday} चुना हुआ है। कोई बात नहीं, बटन पास-पास हैं, ऐसा हो जाता है। | पीला घेरा देखिए। हमारा शनिवार वहीं है।',
          mr: 'आत्ता {weekday} निवडलेला आहे. काही हरकत नाही, बटणं जवळजवळ आहेत, असं होतं. | पिवळी चौकट बघा. आपला शनिवार तिथेच आहे.',
          en: "{weekday} is chosen now. That's all right, the buttons are close together and it happens. | See the yellow ring? Our Saturday is there.",
        },
        today: {
          hi: 'अभी आज की ही तारीख चुनी हुई है। हमें आने वाले शनिवार को जाना है। | पहले पीले घेरे वाली तारीख दबाइए, फिर बसें खोजेंगे।',
          mr: 'आत्ता आजचीच तारीख निवडलेली आहे. आपल्याला येत्या शनिवारी जायचं आहे. | आधी पिवळ्या चौकटीतली तारीख दाबा, मग बस शोधूया.',
          en: "Today's date is still chosen. We need to go this coming Saturday. | First tap the date in the yellow ring, then we'll search for buses.",
        },
        later: {
          hi: 'दिन तो शनिवार ही है, पर यह बाद वाले हफ़्ते का है। | हमें इसी आने वाले शनिवार को जाना है। वह पीले घेरे में है।',
          mr: 'वार तर शनिवारच आहे, पण हा नंतरच्या आठवड्यातला आहे. | आपल्याला याच येत्या शनिवारी जायचं आहे. तो पिवळ्या चौकटीत आहे.',
          en: 'It is a Saturday, but from a later week. | We need to go this coming Saturday. It is in the yellow ring.',
        },
        selfCorrected: {
          hi: 'अरे वाह, आपने खुद देखकर तारीख बदल ली! | अब बसें खोजिए दबाइए। देखते हैं, उस दिन कौन-सी बसें हैं।',
          mr: 'अरे वा, तुम्ही स्वतःच बघून तारीख बदललीत! | आता बस शोधा दाबा. बघूया, त्या दिवशी कोणत्या बस आहेत.',
          en: "Oh nice, you noticed it and changed the date yourself! | Now tap Search buses, and we'll see that day's buses.",
        },
        review: {
          hi: '{name}, पैसे देने से पहले, तारीख एक बार फिर देखिए। | हमें आने वाले शनिवार को जाना है, पर यहाँ दूसरा दिन लिखा है। | तारीख के सामने बदलिए दबाइए। बाकी सब वैसा ही रहेगा।',
          mr: '{name}, पैसे देण्याआधी, तारीख पुन्हा एकदा बघा. | आपल्याला येत्या शनिवारी जायचं आहे, पण इथे दुसरा दिवस लिहिला आहे. | तारखेसमोर बदला दाबा. बाकी सगळं तसंच राहील.',
          en: '{name}, look at the date once more before we pay. | We need to go this coming Saturday, but a different day is written here. | Tap Change beside the date. Everything else will stay the same.',
        },
        consequence: {
          hi: '{name}, घबराइए मत, यह सच में नहीं हुआ। | पर असली ऐप में टिकट गलत दिन का बन जाता, और पैसे जा सकते थे। | इसीलिए पैसे देने से पहले तारीख देखते हैं। चलिए, वापस चलकर ठीक करते हैं।',
          mr: '{name}, घाबरू नका, हे खरंच झालं नाही. | पण खऱ्या ॲपमध्ये तिकीट चुकीच्या दिवसाचं झालं असतं, आणि पैसे जाऊ शकले असते. | म्हणूनच पैसे देण्याआधी तारीख बघायची. चला, मागे जाऊन नीट करूया.',
          en: "{name}, don't worry, this did not really happen. | But a real app would have made a ticket for the wrong day, and the money could have been lost. | That is why we check the date before we pay. Come, let's go back and fix it.",
        },
        finishRight: {
          hi: '{name}, देखिए, टिकट बन गया! | तारीख आपने खुद ध्यान से चुनी थी, इसलिए दिन बिल्कुल ठीक है। | असली टिकट मिले, तब भी तारीख, समय और सीट ऐसे ही देख लीजिए।',
          mr: '{name}, बघा, तिकीट तयार झालं! | तारीख तुम्ही स्वतः लक्ष देऊन निवडलीत, म्हणून दिवस अगदी बरोबर आहे. | खरं तिकीट मिळालं, तरी तारीख, वेळ आणि सीट अशीच बघून घ्या.',
          en: '{name}, look, the ticket is ready! | You chose the date with care, so the day is right. | When you get a real ticket, check the date, time and seat just like this.',
        },
        finishFixed: {
          hi: '{name}, टिकट बन गया, और दिन भी सही है! | बीच में तारीख गलत हुई थी, पर आपने बदलकर ठीक कर ली। | असली ऐप में भी, पैसे देने से पहले ऐसे ही बदल सकते हैं।',
          mr: '{name}, तिकीट तयार झालं, आणि दिवसही बरोबर आहे! | मध्ये तारीख चुकली होती, पण तुम्ही बदलून नीट केलीत. | खऱ्या ॲपमध्येही, पैसे देण्याआधी असंच बदलता येतं.',
          en: '{name}, the ticket is ready, and the day is right! | The date went wrong for a moment, but you changed it and put it right. | In a real app too, you can change it like this before you pay.',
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
