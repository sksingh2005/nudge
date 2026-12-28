import { at, words as t } from '@/recipe/pay-home';
import { choice, option, rule } from '@/recipe/purchases';
import type { Recipe, Step, Text } from '@/recipe/types';

export const mapName = t('रास्ता · नक्शा', 'वाट · नकाशा', 'Raasta Maps');
export const mapDetail = t('लोकेशन भेजें या दूरी देखें', 'लोकेशन पाठवा किंवा अंतर पाहा', 'Share location or check distance');
export const mapNotice = t('अभ्यास · जगह शेयर नहीं होती', 'सराव · जागा शेअर होत नाही', 'Practice · No location shared');
export const here = t('आप यहाँ हैं · गुलाब पार्क', 'तुम्ही इथे आहात · गुलाब उद्यान', 'You are here · Gulab Park');
const station = t('नयन रेलवे स्टेशन', 'नयन रेल्वे स्टेशन', 'Nayan Railway Station');
const market = t('फूल बाज़ार', 'फूल बाजार', 'Flower Market');
const meena = t('मीना · बेटी', 'मीना · मुलगी', 'Meena · Daughter');
const share = t('लोकेशन शेयर करें', 'लोकेशन शेअर करा', 'Share location');
const once = t('अभी की जगह एक बार भेजें', 'आत्ताची जागा एकदा पाठवा', 'Send current location once');
const live = t('लाइव लोकेशन', 'लाइव्ह लोकेशन', 'Live location');
const duration = t('15 मिनट', '15 मिनिटे', '15 minutes');
const who = t('किसके साथ?', 'कोणासोबत?', 'Share with');
const stopResult = t('लाइव शेयरिंग बंद है', 'लाइव्ह शेअरिंग बंद आहे', 'Live sharing stopped');
const stop = t('शेयर करना बंद करें', 'शेअर करणे थांबवा', 'Stop sharing');
const directions = t('रास्ता देखें', 'मार्ग पाहा', 'Directions');
const dot = t('नीला बिंदु आपकी जगह है। उसके पास गुलाब पार्क पर टैप करें।', 'निळा ठिपका तुमची जागा आहे. त्याजवळ गुलाब उद्यानावर टॅप करा.', 'The blue dot is you. Tap Gulab Park beside it to open the place card.');
const profile = t('ऊपर दाईं ओर अपनी तस्वीर दबाएँ, फिर लोकेशन शेयरिंग खोलें।', 'वर उजवीकडे तुमच्या फोटोवर टॅप करा, मग लोकेशन शेअरिंग उघडा.', 'Tap your profile at the top right, then open Location sharing.');
const newShare = t('नई शेयरिंग', 'नवीन शेअरिंग', 'New share');
const pinGoal = t('मीना को सिर्फ़ अभी की जगह भेजें', 'मीनाला फक्त आत्ताची जागा पाठवा', 'Send Meena a one-time pin');
const liveGoal = t('मीना · 15 मिनट लाइव, फिर बंद करें', 'मीना · 15 मिनिटे लाइव्ह, मग थांबवा', 'Meena · Live for 15 min, then stop');
const routeGoal = t('रेलवे स्टेशन · सबसे छोटा रास्ता', 'रेल्वे स्टेशन · सर्वात छोटा मार्ग', 'Railway station · Shortest distance');
export const mapLessons = [
  { id: 'plain', label: once }, { id: 'live', label: live },
  { id: 'route', label: t('दूरी और रास्ता', 'अंतर आणि मार्ग', 'Distance & directions') },
] as const;

function finish(id: string, title: Text, words: Text): Step {
  const hint = at(words, 'tick');
  return { id, kind: 'receipt', title, hint, guidance: { welcome: [hint] } };
}

function sharing(moving: boolean) {
  const mode = moving ? 'updates' : 'staticPin';
  const contact = moving ? 'liveContact' : 'pinContact';
  const steps: Step[] = [
    choice(moving ? 'liveDot' : 'pinDot', mapName, here, [option('here', here)], at(moving ? profile : dot, 'choices'), share),
    choice(mode, share, here, moving ? [option('live', newShare)] : [
      option('once', once, t('जगह नहीं बदलेगी', 'जागा बदलणार नाही', 'The pin stays here')),
      option('live', live, t('चलने पर जगह बदलती रहेगी', 'चालताना जागा बदलत राहील', 'Updates as you move')),
    ], at(moving
      ? t('नई शेयरिंग चुनें। फिर तय करेंगे कि कितनी देर जगह दिखानी है।', 'नवीन शेअरिंग निवडा. मग किती वेळ जागा दाखवायची ते ठरवूया.', 'Tap New share. Next you’ll choose how long to share.')
      : t('मीना को बस मिलने की जगह चाहिए। एक बार भेजना काफ़ी है।', 'मीनाला फक्त भेटायची जागा हवी आहे. एकदा पाठवणं पुरेसं आहे.', 'Meena only needs the meeting point. Sending it once is enough.'), 'choices')),
  ];
  if (moving) steps.push(choice('duration', live, t('कितनी देर?', 'किती वेळ?', 'For how long?'),
    [option('15', duration), option('always', t('जब तक बंद न करें', 'बंद करेपर्यंत', 'Until you turn it off'))],
    at(t('जितनी देर ज़रूरत हो उतना ही समय चुनें। आज पंद्रह मिनट।', 'गरज असेल तेवढाच वेळ निवडा. आज पंधरा मिनिटे.', 'Limit sharing to the time you need. Today that’s fifteen minutes.'), 'choices'), t('संपर्क चुनें', 'संपर्क निवडा', 'Choose contact')));
  steps.push(choice(contact, moving ? live : once, who, [
    option('group', t('कॉलोनी समूह · 38 लोग', 'सोसायटी गट · 38 जण', 'Neighbourhood group · 38 people')), option('meena', meena),
  ], at(t('नाम मिलाकर देख लें। सिर्फ़ बेटी मीना को भेजना है।', 'नाव तपासा. फक्त मुलगी मीनाला पाठवायचं आहे.', 'Check the name before sharing. Only your daughter Meena needs this.'), 'choices'),
  t('अभ्यास में भेजें', 'सरावात पाठवा', 'Share in practice')));
  if (moving) steps.push(choice('stop', live, t('अभी शेयर हो रहा है', 'सध्या शेअर होत आहे', 'Sharing now'), [option('meena', meena, duration)],
    at(t('रोकने के लिए ऊपर अपनी तस्वीर, फिर लोकेशन शेयरिंग दबाएँ। मीना चुनकर बंद करें।', 'थांबवण्यासाठी तुमचा फोटो, मग लोकेशन शेअरिंग दाबा. मीना निवडून थांबवा.', 'Open your profile and Location sharing again. Select Meena and tap Stop.'), 'choices'), stop));
  steps.push(moving ? finish('stopped', stopResult, t('अब मीना को नई जगह नहीं दिखेगी। असल में कुछ नहीं भेजा गया।', 'आता मीनाला नवीन जागा दिसणार नाही. प्रत्यक्षात काहीही पाठवलं नाही.', 'Meena would stop seeing updates now. Nothing was actually sent.'))
    : finish('sent', t('मीना को पिन भेजा · अभ्यास', 'मीनाला पिन पाठवला · सराव', 'Practice pin sent to Meena'), t('मीना को पार्क की जगह दिखती, आपकी आगे की चाल नहीं। असल में कुछ नहीं भेजा गया।', 'मीनाला उद्यानाची जागा दिसली असती, पुढचा प्रवास नाही. प्रत्यक्षात काहीही पाठवलं नाही.', 'Meena would see the park, even after you leave. Nothing was actually sent.')));
  return {
    goal: { short: moving ? liveGoal : pinGoal, line: moving ? profile : dot,
      facts: [{ label: who, value: meena }, { label: share, value: moving ? liveGoal : once }],
      wants: { [mode]: moving ? 'live' : 'once', [contact]: 'meena', ...(moving ? { duration: '15' } : {}) } },
    steps, route: { from: here, to: meena },
    rules: [
      ...(moving ? [] : [rule(mode, t('लाइव से आगे की जगह भी दिखेगी। सिर्फ़ अभी की जगह एक बार भेजें।', 'लाइव्हमुळे पुढची जागाही दिसेल. फक्त आत्ताची जागा एकदा पाठवा.', 'Live would also show where you go next. Send the current location once.'))]),
      ...(moving ? [rule('duration', t('बंद करना भूल गए तो भी जगह दिखती रहेगी। पंद्रह मिनट चुनें।', 'बंद करायचं विसरल्यास जागा दिसत राहील. पंधरा मिनिटे निवडा.', 'Sharing could continue if you forget to stop. Choose fifteen minutes.'))] : []),
      rule(contact, t('समूह में सभी लोग जगह देख पाएँगे। सिर्फ़ मीना चुनें।', 'गटात सगळ्यांना जागा दिसेल. फक्त मीना निवडा.', 'Everyone in the group could see your location. Choose only Meena.')),
    ],
  };
}
const find = t('नयन रेलवे स्टेशन खोजिए। नाम लिखें या नक्शे पर चुनें।', 'नयन रेल्वे स्टेशन शोधा. नाव लिहा किंवा नकाशावर निवडा.', 'Find Nayan Railway Station. Type its name or tap it on the map.');
const walk = t('पैदल', 'पायी', 'Walk');
const distance = t('1.2 किमी · 16 मिनट', '1.2 किमी · 16 मिनिटे', '1.2 km · 16 min');
const arrive = t('स्टेशन पहुँच गए', 'स्टेशनला पोहोचलो', 'Arrived at the station');
export const maps: Recipe = {
  id: 'maps', picture: 'maps', appName: mapName, ...sharing(false),
  variations: [{ id: 'plain', initial: {} }, { id: 'live', initial: {}, ...sharing(true) }, {
    id: 'route', initial: {}, route: { from: here, to: station },
    goal: { short: routeGoal, line: find, wants: { place: 'station', travel: 'walk' },
      facts: [{ label: t('कहाँ से', 'कुठून', 'From'), value: here }, { label: t('कहाँ तक', 'कुठे', 'To'), value: station }, { label: directions, value: routeGoal }] },
    steps: [
      { ...choice('place', mapName, t('आसपास', 'जवळपास', 'Nearby'), [option('market', market), option('station', station)],
        at(find, 'choices'), directions), search: t('जगह खोजें', 'ठिकाण शोधा', 'Search for a place') },
      choice('travel', station, t('दूरी और समय मिलाएँ', 'अंतर आणि वेळ पाहा', 'Compare distance and time'), [
        option('car', t('कार', 'कार', 'Drive'), t('2.4 किमी · 8 मिनट', '2.4 किमी · 8 मिनिटे', '2.4 km · 8 min')),
        option('walk', walk, distance),
        option('bus', t('बस', 'बस', 'Bus'), t('2 किमी · 12 मिनट', '2 किमी · 12 मिनिटे', '2 km · 12 min')),
      ], at(t('किलोमीटर दूरी बताते हैं और मिनट समय। आज कम दूरी वाला रास्ता चुनें।', 'किलोमीटर म्हणजे अंतर आणि मिनिटे म्हणजे वेळ. आज कमी अंतराचा मार्ग निवडा.', 'Kilometres tell you how far. Minutes tell you how long. Choose the shortest distance.'), 'choices'),
      t('शुरू करें', 'सुरू करा', 'Start')),
      choice('navigate', station, distance, [option('turn', t('800 मीटर सीधे, फिर बाएँ', '800 मीटर सरळ, मग डावीकडे', 'Go straight 800 m, then turn left'))],
        at(t('नीले रास्ते पर आगे बाएँ मुड़ना है। तीर के साथ रास्ता देखिए।', 'निळ्या मार्गावर पुढे डावीकडे वळायचं आहे. बाणाकडे पाहा.', 'Follow the arrow along the blue route. The next turn is on the left.'), 'choices')),
      choice('turn', station, walk, [option('arrive', t('400 मीटर सीधे स्टेशन तक', '400 मीटर सरळ स्टेशनपर्यंत', 'Continue 400 m to the station'))],
        at(t('नीला बिंदु अब मोड़ पर है। स्टेशन तक चार सौ मीटर बाकी हैं।', 'निळा ठिपका आता वळणावर आहे. स्टेशनपर्यंत चारशे मीटर बाकी आहेत.', 'The blue dot is at the turn. There are four hundred metres left.'), 'choices'), arrive),
      finish('arrived', arrive, t('पैदल रास्ता एक दशमलव दो किलोमीटर था। कार से समय कम लगता, पर दूरी ज़्यादा थी।', 'पायी मार्ग एक पूर्णांक दोन दशांश किलोमीटर होता. कारने वेळ कमी लागला असता, पण अंतर जास्त होतं.', 'The walk was one point two kilometres. Driving was faster but farther.')),
    ],
    rules: [
      rule('place', t('यह फूल बाज़ार है। नयन रेलवे स्टेशन चुनें।', 'हा फूल बाजार आहे. नयन रेल्वे स्टेशन निवडा.', 'That pin is the market. Select Nayan Railway Station.')),
      rule('travel', t('समय कम है, पर दूरी ज़्यादा। पैदल रास्ता सिर्फ़ एक दशमलव दो किलोमीटर है।', 'वेळ कमी आहे पण अंतर जास्त. पायी मार्ग फक्त एक पूर्णांक दोन दशांश किलोमीटर आहे.', 'That takes fewer minutes but covers more ground. Walking is only one point two kilometres.')),
    ],
  }],
};
