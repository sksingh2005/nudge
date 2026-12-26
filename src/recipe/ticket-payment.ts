import { at, payName, words } from '@/recipe/pay-home';
import type { Step } from '@/recipe/types';
import { upi } from '@/recipe/upi';

const choose = at(words(
  'टिकट की कुल रकम देख लीजिए। | अब नीचे सीखो पे दबाइए। अभी पैसे नहीं जाएँगे।',
  'तिकिटाची एकूण रक्कम पाहा. | आता खाली शिका पे दाबा. अजून पैसे जाणार नाहीत.',
  'Check the total fare. | Tap Seekho Pay below. No money will move yet.',
), 'details', 'done');

const check = at(words(
  'सीखो पे खुल गया है। टिकट बुक करने वाले ऐप का नाम और रकम मिला लीजिए। | सही हों तो नीचे वाला बटन दबाइए। फिर अभ्यास वाला पिन डालेंगे।',
  'शिका पे उघडलं आहे. तिकीट बुक करणाऱ्या ॲपचं नाव आणि रक्कम तपासा. | बरोबर असेल तर खालचं बटण दाबा. मग सरावाचा पिन टाकूया.',
  'Seekho Pay is open. Check the booking app’s name and the fare. | If both look right, tap the button below. Next we’ll use the practice PIN.',
), 'details', 'done');

// A merchant handoff supplies both the recipient and the exact fare.
export const ticketPayment: Step[] = [
  {
    kind: 'pay', id: 'pay', title: words('भुगतान', 'भरणा', 'Payment'),
    hint: choose, guidance: { welcome: [choose], stuck: [choose] },
  },
  {
    kind: 'confirm', id: 'confirm', title: payName,
    hint: check, guidance: { welcome: [check], stuck: [check] },
  },
  ...upi.steps.filter(step => step.kind === 'pin'),
];
