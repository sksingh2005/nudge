import { buildAttempt } from '@/recipe/attempt';
import { cab } from '@/recipe/cab';
import { food, foodUpi } from '@/recipe/food';
import { compatibleLesson, generatedCab, isPaperwork, lessonId } from '@/recipe/lesson';
import { findRecipe } from '@/recipe';
import { advancePayment, canRetry, matches, outcomes, restorePayment, startPayment } from './payment';
import { canOpen, findMistakes, foodOrderResult, startSession, totalInr } from './session';

const today = new Date(2026, 11, 28);
const attempt = buildAttempt(cab, 'plain', today);
const session = { ...startSession(attempt), screen: 'pin', choices: attempt.wants };

test.each(outcomes)('preserves the same reference through interruption and %s', outcome => {
  const first = startPayment(attempt, session, '4821', outcome, today.getTime());
  const restored = JSON.parse(JSON.stringify(first));
  expect(canRetry(restored.phase)).toBe(false);
  const result = advancePayment(restored, 'processing');
  expect(result.phase).toBe(outcome);
  expect(advancePayment(result, 'processing')).toBe(result);
  expect(canRetry(result.phase)).toBe(outcome === 'failed');
  const checked = advancePayment(result, outcome);
  expect(checked.reference).toBe(first.reference);
  expect(checked.phase).toBe(outcome === 'debited' ? 'reversed' : outcome === 'failed' ? 'failed' : 'settled');
  expect(canRetry(checked.phase)).toBe(outcome === 'failed' || outcome === 'debited');
  expect(advancePayment(checked, checked.phase)).toBe(checked);
  expect(matches(checked, attempt, session)).toBe(true);
  expect(matches({ ...checked, amount: 1 }, attempt, session)).toBe(false);
  expect(matches({ ...checked, recipient: 'different' }, attempt, session)).toBe(false);
  expect(Object.keys(first).sort()).toEqual(['amount', 'bank', 'created', 'outcome', 'phase', 'recipient', 'reference']);
});

test('voice lessons accept only supported tasks and plausible, ordered fictional fares', () => {
  expect(lessonId({ task: 'other' })).toBeNull();
  expect(lessonId({ task: 'cab', fares: [1, 2, 3] })).toBeNull();
  expect(lessonId({ task: 'cab', fares: [180, 180, 310] })).toBeNull();
  expect(lessonId({ task: 'cab', fares: [150, 251, 310] })).toBeNull();
  expect(generatedCab('cab-140-240-310/extra')).toBeUndefined();
  expect(compatibleLesson('गैस सिलेंडर बुक करें', 'recharge')).toBe(false);
  expect(compatibleLesson('कैब बुक करें', 'food-upi')).toBe(false);
  expect(compatibleLesson('Book a cab to the station', 'cab-150-240-310')).toBe(true);
});

test.each([
  'सीनियर सिटीज़न वाला बस पास बनवाने का फॉर्म भरना है।', 'बैंक में पैसे जमा करने की पर्ची भरना सीखना है।',
  'बेटे को पार्सल भेजने का फॉर्म भरना सिखाइए।', 'बस का पास बनवाना है', 'बुढ़ापा पेंशन के लिए अर्ज़ी देनी है।',
  'पेन्शनसाठी अर्ज भरायचा आहे', 'Fill in a bank deposit slip', 'Apply for a bus pass', 'பாஸ்போர்ட் படிவத்தை நிரப்ப வேண்டும்',
])('a request for paperwork opens no lesson: %s', request => {
  expect(isPaperwork(request)).toBe(true);
});

test.each([
  'मुझे बस का टिकट बुक करना सीखना है।', 'बस टिकट का फॉर्म भरना है', 'प्लेटफॉर्म नंबर देखकर ट्रेन पकड़नी है',
  'बस स्टैंड के पास कैब बुलानी है', 'मेरे पास की दुकान पर पैसे देने हैं', 'डॉक्टर की पर्ची बनवानी है',
  'अर्जुन के घर कैब से जाना है', 'बिजली का बिल भरना सीखना है।', 'Book a cab from platform 2', 'मोबाइल रिचार्ज करना सिखाइए।',
])('an everyday request is not mistaken for paperwork: %s', request => {
  expect(isPaperwork(request)).toBe(false);
});

test('generated fares carry through the booking, with two affordable cars and one quick affordable car', () => {
  const id = lessonId({ task: 'cab', fares: [150, 240, 310] })!;
  const recipe = findRecipe(id)!;
  expect(recipe.steps.map(s => s.id)).toEqual(['destination', 'pickup', 'ride', 'method', 'car', 'pay', 'confirm', 'pin', 'receipt']);
  const plain = buildAttempt(recipe, 'plain', today);
  const soon = buildAttempt(recipe, 'soon', today);
  expect(totalInr(session, plain)).toBe(150);
  expect(findMistakes(session, plain)).toHaveLength(0);
  expect(findMistakes(session, soon)).toHaveLength(1);
  const faster = { ...session, choices: soon.wants };
  expect(totalInr(faster, soon)).toBe(240);
  expect(findMistakes(faster, plain)).toHaveLength(0);
  expect(findMistakes(faster, soon)).toHaveLength(0);
  expect(findMistakes({ ...session, choices: { ...session.choices, ride: 'large' } }, plain)).toHaveLength(1);
});

test.each([food, foodUpi])('only the online meal goes from review to UPI before placing an order ($id)', recipe => {
  const order = buildAttempt(recipe, 'plain', today);
  const review = { ...startSession(order), screen: 'review', choices: { ...order.wants, restaurant: 'kitchen' } };
  expect(canOpen('receipt', review, order)).toBe(false);
  if (recipe === food) {
    expect(foodOrderResult(review, order)).toBe('receipt');
    expect(canOpen('pin', review, order)).toBe(false);
  } else {
    expect(foodOrderResult(review, order)).toBeUndefined();
    expect(canOpen('pin', review, order)).toBe(true);
    expect(foodOrderResult({ ...review, screen: 'pin' }, order)).toBe('receipt');
    expect(foodOrderResult({ ...review, choices: { ...review.choices, method: 'cod' } }, order)).toBe('what-if');
  }
});

test('reopens the same pending checkout but rejects mismatched, corrupt or private fields', () => {
  const payment = advancePayment(startPayment(attempt, session, '7306', 'pending', today.getTime()), 'processing');
  const record = { payment, today: today.getTime(), variation: 'plain', choices: session.choices };
  const restored = restorePayment(cab, JSON.stringify(record));
  expect(restored?.data.payment).toEqual(payment);
  expect(restored?.practice.session.choices).toEqual(session.choices);
  expect(restorePayment(cab, '{')).toBeUndefined();
  expect(restorePayment(cab, JSON.stringify({ ...record, payment: { ...payment, phase: 'reversed' } }))).toBeUndefined();
  expect(restorePayment(cab, JSON.stringify({ ...record, choices: { ...session.choices, pin: 'fake' } }))).toBeUndefined();
  expect(restorePayment(cab, JSON.stringify({ ...record, choices: { ...session.choices, ride: 'sedan' } }))).toBeUndefined();
});

test.each(foodUpi.variations)('phone checkout gates every payment step for $id', ({ id }) => {
  const order = buildAttempt(foodUpi, id, today);
  const correct = { ...startSession(order), screen: 'review', choices: { ...order.wants, restaurant: 'rice' } };
  for (const step of ['pay', 'confirm', 'pin']) {
    expect(canOpen(step, correct, order)).toBe(true);
    for (const [field, value] of Object.entries({ dish: 'rice', quantity: '3', tip: '30', delivery: 'office', method: 'cod' })) {
      expect(canOpen(step, { ...correct, choices: { ...correct.choices, [field]: value } }, order)).toBe(false);
    }
  }
});
