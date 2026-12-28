import { at, words as t } from '@/recipe/pay-home';
import { checkout, choice, option, rule, tour } from '@/recipe/purchases';
import { merchantPay, shop } from '@/recipe/shopping';
import type { Recipe, Value } from '@/recipe/types';

export const meal = {
  switch: t('रेस्तराँ बदलने पर यह खाना कार्ट से हट जाएगा।', 'हॉटेल बदलल्यास हा पदार्थ कार्टमधून काढला जाईल.', 'Changing restaurants will remove this meal from your cart.'),
  replaceCart: t('कार्ट खाली करके बदलें', 'कार्ट रिकामं करून बदला', 'Clear cart and switch'),
  keep: t('कार्ट रहने दें', 'कार्ट ठेवा', 'Keep my cart'),
  fees: t('शुल्क', 'शुल्क', 'fees'),
  update: t('कार्ट बदलें', 'कार्ट बदला', 'Update cart'),
  note: t('डिलीवरी के लिए संदेश (वैकल्पिक)', 'डिलिव्हरीसाठी सूचना (ऐच्छिक)', 'Delivery note (optional)'),
  deliver: t('यहाँ मँगाएँ', 'इथे मागवा', 'Deliver to'),
  use: t('चुनें', 'निवडा', 'Use'),
  cash: t('खाना मिलने पर नकद', 'जेवण आल्यावर रोख', 'Cash on delivery'),
  subtotal: t('खाने की कीमत', 'जेवणाची किंमत', 'Item subtotal'),
  payNow: t('अभी भुगतान करें', 'आत्ता पैसे द्या', 'Pay now'),
  due: t('मिलने पर बाकी', 'आल्यावर बाकी', 'Due on arrival'),
  now: t('अभी देना है', 'आत्ता द्यायचे', 'Due now'),
  restaurant: t('रेस्तराँ', 'हॉटेल', 'Restaurant'),
  dish: t('पकवान', 'पदार्थ', 'Dish'),
  order: t('आज का ऑर्डर', 'आजची ऑर्डर', 'Today’s order'),
  name: t('घर का खाना', 'घरचं जेवण', 'Ghar Ka Khana'),
  nearby: t('आसपास के रेस्तराँ', 'जवळची उपाहारगृहे', 'Restaurants near you'),
  search: t('खाना या रेस्तराँ खोजें', 'पदार्थ किंवा हॉटेल शोधा', 'Search dishes or restaurants'),
  empty: t('कुछ नहीं मिला। खोज हटाकर देखिए।', 'काही सापडलं नाही. शोध पुसून पाहा.', 'No matches. Clear search to see both restaurants.'),
  menu: t('मेन्यू', 'मेनू', 'Menu'),
  add: t('जोड़ें', 'जोडा', 'ADD'),
  swap: t('बदलें', 'बदला', 'Replace'),
  vegOnly: t('सिर्फ़ शाकाहारी', 'फक्त शाकाहारी', 'Veg only'),
  veg: t('शाकाहारी', 'शाकाहारी', 'Veg'),
  meat: t('मांसाहारी', 'मांसाहारी', 'Non-veg'),
  cart: t('कार्ट देखें', 'कार्ट पाहा', 'View cart'),
  bill: t('बिल देखें', 'बिल पाहा', 'View bill'),
  pack: t('पैकिंग', 'पॅकिंग', 'Packaging'),
  tip: t('डिलीवरी की टिप', 'डिलिव्हरीसाठी टीप', 'Delivery tip'),
  none: t('बिना टिप', 'टीप नको', 'No tip'),
  optional: t('टिप देना आपकी मर्ज़ी है।', 'टीप देणं ऐच्छिक आहे.', 'A tip is optional.'),
  payment: t('भुगतान चुनें', 'पेमेंट निवडा', 'Choose payment'),
  eta: t('मिनट', 'मिनिटे', 'min'),
  done: t('अभ्यास पूरा। असली खाना नहीं आएगा।', 'सराव पूर्ण. खरं जेवण येणार नाही.', 'Practice complete. No food will be delivered.'),
};
export const places = [
  option('kitchen', t('गुलाब रसोई', 'गुलाब स्वयंपाकघर', 'Gulab Kitchen'), t('थाली · उत्तर भारतीय', 'थाळी · उत्तर भारतीय', 'Thalis · North Indian')),
  option('rice', t('दावत हाउस', 'दावत हाउस', 'Daawat House'), t('बिरयानी · थाली', 'बिर्याणी · थाळी', 'Biryani · Thalis')),
];
export const dishes = [
  option('veg', t('शाकाहारी थाली', 'शाकाहारी थाळी', 'Veg thali'), t('दाल, पनीर, चावल और रोटी', 'डाळ, पनीर, भात आणि पोळी', 'Dal, paneer, rice and roti'), 125),
  option('chicken', t('चिकन थाली', 'चिकन थाळी', 'Chicken thali'), t('चिकन करी, चावल और रोटी', 'चिकन रस्सा, भात आणि पोळी', 'Chicken curry, rice and roti'), 155),
  option('rice', t('वेज बिरयानी', 'व्हेज बिर्याणी', 'Veg biryani'), t('सब्ज़ियाँ, चावल और रायता', 'भाज्या, भात आणि रायते', 'Vegetables, rice and raita'), 145),
];
export function foodBill(c: Record<string, Value>) {
  const items = (dishes.find(d => d.id === c.dish)?.priceInr ?? 0) * Number(c.quantity ?? 1);
  const delivery = items ? 20 : 0;
  const packing = items ? 10 : 0;
  const tip = items ? Number(c.tip ?? 0) : 0;
  return { items, delivery, packing, tip, total: items + delivery + packing + tip };
}
const goal = t('घर पर दो शाकाहारी थालियाँ। ₹300 तक, मिलने पर नकद।', 'घरी दोन शाकाहारी थाळ्या. ₹300 पर्यंत, आल्यावर रोख.', 'Two veg thalis to Home · ₹300 or less · Cash on delivery');
const browse = tour(
  ['search', t('थाली खोज सकते हैं या नीचे देख सकते हैं।', 'थाळी शोधा किंवा खाली पाहा.', 'Search for thali, or browse below.')],
  ['choices', t('ये तारे रेटिंग बताते हैं। मेन्यू देखने के लिए रेस्तराँ पर टैप कीजिए।', 'तारे आणि वेळ पाहा. मेनूसाठी हॉटेलवर दाबा.', 'Compare ratings and delivery times. Tap a restaurant to open its menu.')]);
const menu = tour(
  ['choices', t('हरे बिंदु के साथ शाकाहारी थाली पढ़िए।', 'हिरव्या ठिपक्याजवळ शाकाहारी थाळी वाचा.', 'Look for the green dot and read the name, Veg thali.')],
  ['entry', t('थाली की तस्वीर के नीचे बटन दबाइए।', 'थाळीच्या चित्राखालचं बटण दाबा.', 'Tap the button below the veg thali photo.')]);
const addOne = at(t('एक थाली है। प्लस दबाकर दो करिए।', 'एक थाळी आहे. अधिक दाबून दोन करा.', 'There is one meal. Tap plus once for two.'), 'entry');
const reduceCount = at(t('दो से ज़्यादा हैं। माइनस दबाकर दो करिए।', 'दोनपेक्षा जास्त आहेत. वजा दाबून दोन करा.', 'That’s more than two. Tap minus until the count is two.'), 'entry');
const two = at(t('अब दो हैं। नीचे कार्ट देखें दबाइए।', 'आता दोन आहेत. खाली कार्ट पाहा दाबा.', 'That’s two. Tap View cart below.'), 'done');
const count = at(t('गिनती देखिए। प्लस से बढ़ती है और माइनस से घटती है। हमें दो चाहिए।', 'संख्या पाहा. अधिक दाबल्यावर वाढते, वजा दाबल्यावर कमी होते. आपल्याला दोन हव्यात.', 'Check the count. Plus adds one and minus takes one away. We need two.'), 'choices');
const bill = tour(
  ['choices', t('टिप देना ज़रूरी नहीं है। चाहें तो बिना टिप चुनिए।', 'टीप देणं गरजेचं नाही. टीप नको निवडू शकता.', 'A tip is optional. You can choose No tip.')],
  ['price', t('डिलीवरी और पैकिंग जोड़कर कुल तीन सौ रुपये तक होना चाहिए।', 'डिलिव्हरी आणि पॅकिंगसह एकूण तीनशे रुपयांच्या आत पाहिजे.', 'Check the total including delivery and packaging. Our limit is three hundred rupees.')]);
const address = at(t('आज खाना घर पर मँगाना है ना? एक बार डिलीवरी का पता चेक कर लें।', 'आज जेवण घरी मागवायचंय. एकदा बघूया, पत्ता घरचाच आहे ना?', 'We’re having lunch at home, right? Let’s check the delivery address once.'), 'choices');
const payment = at(t('अच्छा, कैश ऑन डिलीवरी का मतलब है खाना आए तब पैसे देना। यहाँ नकद वाला बटन चुनिए।', 'रोख निवडल्यास जेवण आल्यावर पैसे द्यायचे. आज ते निवडा.', 'With cash on delivery, we pay when the food comes. Let’s go with that today.'), 'choices');
const review = tour(
  ['details', t('थाली, गिनती, पता और भुगतान फिर देखिए। बदलने के लिए साथ वाला बटन दबाइए।', 'थाळी, संख्या, पत्ता आणि पैसे कसे द्यायचे ते तपासा. शेजारी बदलता येईल.', 'Check the meals, address and payment. Tap Change beside anything you want to fix.')],
  ['done', t('कुल सही हो तो अभ्यास का ऑर्डर कीजिए।', 'एकूण बरोबर असल्यास सरावाची ऑर्डर द्या.', 'If the total looks right, tap Place order for practice.')]);
const receipt = at(t('आपने दो थालियाँ बजट में मँगाईं। ये अभ्यास था। असली ऐप में ऑर्डर की स्थिति देख सकते हैं।', 'दोन थाळ्या बजेटमध्ये मागवल्या. हा सराव होता. खऱ्या ॲपमध्ये ऑर्डर कुठे आहे ते पाहता येतं.', 'You kept two meals within budget. This was practice. In a real app you can now track the order.'), 'tick');
const initial = { quantity: '1', tip: '0' };
export const food: Recipe = {
  purchase: { total: 125, priceField: 'dish', quantityField: 'quantity', payeeField: 'restaurant' },
  id: 'food', appName: meal.name, picture: 'food', route: { from: meal.name, to: shop.address },
  goal: { short: goal, facts: [{ label: meal.order, value: goal }], line: browse,
    wants: { dish: 'veg', quantity: '2', tip: '0', delivery: 'home', method: 'cod' } },
  steps: [
    choice('restaurant', meal.nearby, meal.restaurant, places, browse, meal.menu,
      t('चलिए, इनका मेन्यू देखते हैं।', 'चला, यांचा मेनू बघूया.', 'Let’s see what they have on the menu.')),
    { ...choice('dish', meal.menu, meal.dish, dishes, menu, meal.cart),
      says: { one: addOne, two, extra: reduceCount } },
    choice('quantity', shop.cart, shop.quantity, ['1','2','3','4'].map(n => option(n, t(n,n,n))), count, meal.bill,
      t('बस, दो थालियाँ हो गईं। अब बिल में टोटल देख लें, यानी कुल कितने रुपये हुए।', 'दोन थाळ्या झाल्या. आता एकूण किती झालं ते बघूया.', 'That’s two meals. Let’s see what they come to.')),
    choice('tip', shop.total, meal.tip, [option('0', meal.none), option('30', t('₹30','₹30','₹30'))], bill, shop.addressNext,
      t('बिना टिप के ही रहने देते हैं। अब पता देख लें।', 'टीप नको. आता पत्ता बघूया.', 'We’ll skip the tip. Let’s check the address.')),
    choice('delivery', shop.address, shop.address, [
      option('home', t('घर','घर','Home'), t('मकान 12 · गुलाब नगर','घर 12 · गुलाब नगर','House 12 · Gulab Nagar')),
      option('office', t('दफ़्तर','ऑफिस','Office'), t('कक्ष 8 · बाज़ार रोड','खोली 8 · बाजार मार्ग','Room 8 · Market Road')),
    ], address, meal.payment,
      t('हाँ, घर का पता है। अब देख लें कि पैसे कब देने हैं।', 'हो, घरचा पत्ता आहे. आता पैसे कधी द्यायचे ते बघूया.', 'We’ve got the home address. Let’s see when to pay.')),
    choice('method', shop.paymentStep, shop.method, [option('cod', meal.cash), option('upi', shop.online)], payment, shop.review,
      t('पैसे खाना आने पर देंगे। पहले ऑर्डर देख लेते हैं।', 'जेवण आल्यावर पैसे देऊ. आधी ऑर्डर बघूया.', 'We’ll pay when lunch arrives. Let’s check the order.')),
    { id: 'review', kind: 'review', title: shop.review, hint: review, guidance: { welcome: [review] } },
    { id: 'receipt', kind: 'receipt', title: shop.done, hint: receipt, guidance: { welcome: [receipt] } },
  ],
  rules: [
    rule('dish', t('इससे दूसरी डिश आएगी। हरे बिंदु वाली शाकाहारी थाली चुनिए।', 'यामुळे वेगळा पदार्थ येईल. हिरव्या ठिपक्याची शाकाहारी थाळी निवडा.', 'That would bring a different dish. Choose Veg thali with the green dot.')),
    rule('quantity', t('इस गिनती से दो थालियाँ नहीं आएँगी। प्लस या माइनस से दो करिए।', 'या संख्येने दोन थाळ्या येणार नाहीत. अधिक किंवा वजा दाबून दोन करा.', 'That count won’t give us two meals. Use plus or minus to reach two.')),
    rule('tip', t('दो थालियों के साथ टिप से बजट पार होगा। बिना टिप चुनिए।', 'दोन थाळ्यांसोबत टीप दिल्यास बजेट वाढेल. टीप नको निवडा.', 'With two veg thalis the tip takes us over budget. Choose No tip.')),
    rule('delivery', t('अरे, ये तो दफ़्तर का पता है। अभी बदल सकते हैं। घर चुन लीजिए।', 'हा ऑफिसचा पत्ता आहे. अजून बदलता येईल. घर निवडा.', 'That’s the office address. We can still change it. Tap Home.')),
    rule('method', t('यूपीआई से अभी पैसे देने होंगे। मिलने पर नकद चुनिए।', 'यूपीआयने आत्ताच पैसे द्यावे लागतील. आल्यावर रोख निवडा.', 'UPI would mean paying now. Choose cash on delivery to pay when the food arrives.')),
  ],
  variations: [
    { id: 'plain', initial }, { id: 'food-address', initial: { ...initial, delivery: 'office' } },
    { id: 'food-type', initial }, { id: 'food-count', initial: { ...initial, quantity: '3' } },
    { id: 'food-tip', initial: { ...initial, tip: '30' } }, { id: 'food-pay', initial: { ...initial, method: 'upi' } },
  ],
};

const onlineGoal = t('घर पर दो शाकाहारी थालियाँ। ₹300 तक, यूपीआई से अभी भुगतान।', 'घरी दोन शाकाहारी थाळ्या. ₹300 पर्यंत, आत्ताच यूपीआयने पैसे द्या.', 'Two veg thalis to Home · ₹300 or less · Pay now by UPI');
const onlineMethod = at(t('आज यूपीआई से अभी पैसे देने का अभ्यास करेंगे।', 'आज आत्ताच यूपीआयने पैसे द्यायचा सराव करूया.', 'This time, let’s practise paying now with UPI.'), 'choices');
const onlineReview = at(t('पता और कुल रकम मिला लीजिए। | सही है तो भुगतान पर चलें।', 'पत्ता आणि रक्कम तपासा. | बरोबर असल्यास पेमेंट करूया.', 'Have a look at the address and total. | If those look right, let’s go to payment.'), 'details', 'done');
export const foodUpi: Recipe = {
  ...food, id: 'food-upi',
  goal: { ...food.goal, short: onlineGoal, facts: [{ label: meal.order, value: onlineGoal }], wants: { ...food.goal.wants, method: 'upi' } },
  steps: [
    ...food.steps.slice(0, food.steps.findIndex(step => step.id === 'method')),
    choice('method', shop.paymentStep, shop.method, [option('cod', meal.cash), option('upi', shop.online)], onlineMethod, shop.review),
    { id: 'review', kind: 'review', title: shop.review, hint: onlineReview, guidance: { welcome: [onlineReview] } },
    merchantPay, ...checkout, food.steps[food.steps.length - 1],
  ],
  rules: [...food.rules.filter(r => r.field !== 'method'), rule('method', t('नकद में खाना आने पर पैसे देंगे। अभी देने के लिए यूपीआई चुन लीजिए।', 'रोख पैसे जेवण आल्यावर द्यायचे. आत्ता देण्यासाठी यूपीआय निवडा.', 'Cash is for when the food arrives. Choose UPI to pay now.'))],
  variations: [food.variations[0], ...food.variations.slice(1).filter(v => v.id !== 'food-pay')],
};
