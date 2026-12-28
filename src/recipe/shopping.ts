import { at, payName, words as t } from '@/recipe/pay-home';
import { choice, option, rule, tour } from '@/recipe/purchases';
import type { ChooseStep, Point, Recipe, Text, Value } from '@/recipe/types';
import { upi } from '@/recipe/upi';

export const shop = {
  name: t('अपनी दुकान', 'आपलं दुकान', 'Apni Dukaan'),
  compactGoal: t('1 नीली सूती साड़ी · घर · ₹500 तक', '1 निळी सुती साडी · घर · ₹500 पर्यंत', '1 blue cotton saree · Home · Up to ₹500'),
  again: t('फिर खरीदारी करें', 'पुन्हा खरेदी करा', 'Shop again'),
  update: t('कार्ट बदलें', 'कार्ट बदला', 'Update cart'),
  lesson: t('ऑनलाइन खरीदारी', 'ऑनलाइन खरेदी', 'Online shopping'),
  lessonDetail: t('सामान खोजें, जाँचें और ऑर्डर करें', 'वस्तू शोधा, तपासा आणि मागवा', 'Find an item, check the details and place an order'),
  search: t('साड़ी खोजें', 'साडी शोधा', 'Search for sarees'),
  searchTerm: t('साड़ी', 'साडी', 'Saree'),
  collection: t('साड़ियों की दुकान', 'साड्यांचं दुकान', 'The saree shop'),
  browse: t('साड़ियाँ देखिए', 'साड्या पाहा', 'Shop sarees'),
  all: t('सभी साड़ियाँ', 'सर्व साड्या', 'All sarees'),
  sort: t('क्रम बदलें', 'क्रम बदला', 'Sort'),
  featured: t('दुकान का क्रम', 'दुकानाचा क्रम', 'Featured'),
  priceLow: t('कम कीमत पहले', 'कमी किंमत आधी', 'Price low to high'),
  priceHigh: t('ज़्यादा कीमत पहले', 'जास्त किंमत आधी', 'Price high to low'),
  suggestions: t('खोज के सुझाव', 'शोधासाठी सूचना', 'Search suggestions'),
  results: t('साड़ियाँ', 'साड्या', 'Sarees'),
  resultCount: t('{count} नतीजे', '{count} निकाल', '{count} results'),
  oneResult: t('1 नतीजा', '1 निकाल', '1 result'),
  noResults: t('कोई साड़ी नहीं मिली। दूसरी खोज आज़माइए।', 'साडी सापडली नाही. दुसरा शब्द शोधा.', 'No sarees found. Try a different search.'),
  clear: t('खोज हटाएँ', 'शोध पुसा', 'Clear search'),
  view: t('विवरण देखिए', 'तपशील पाहा', 'View details'),
  back: t('साड़ियाँ फिर देखिए', 'साड्या पुन्हा पाहा', 'Back to sarees'),
  fabric: t('कपड़ा और लंबाई', 'कापड आणि लांबी', 'Fabric and length'),
  productDetails: t('साड़ी का विवरण', 'साडीचा तपशील', 'Product details'),
  rating: t('रेटिंग', 'रेटिंग', 'Ratings'),
  price: t('कीमत', 'किंमत', 'Price'),
  oldPrice: t('पहले की कीमत', 'आधीची किंमत', 'Previous price'),
  delivery: t('डिलीवरी और नकद भुगतान', 'घरपोच आणि रोख पैसे', 'Delivery & cash availability'),
  returns: t('वापसी की शर्तें', 'परताव्याच्या अटी', 'Return policy'),
  colour: t('रंग चुनिए', 'रंग निवडा', 'Choose colour'),
  fullPhoto: t('पूरी तस्वीर', 'पूर्ण चित्र', 'Full photo'),
  fabricPhoto: t('कपड़ा पास से', 'कापड जवळून', 'Fabric close-up'),
  selectedColour: t('रंग', 'रंग', 'Colour'),
  cart: t('कार्ट', 'कार्ट', 'Cart'),
  cartOne: t('कार्ट में 1', 'कार्टमध्ये 1', 'Cart, 1 item'),
  cartCount: t('कार्ट में {count}', 'कार्टमध्ये {count}', 'Cart, {count} items'),
  emptyCart: t('कार्ट खाली है', 'कार्ट रिकामं आहे', 'Your cart is empty'),
  remove: t('हटाइए', 'काढा', 'Remove'),
  add: t('कार्ट में डालिए', 'कार्टमध्ये ठेवा', 'Add to cart'),
  quantity: t('कितनी चाहिए?', 'किती हव्यात?', 'Quantity'),
  selectedQuantity: t('गिनती', 'संख्या', 'Quantity'),
  decrease: t('गिनती घटाइए', 'संख्या कमी करा', 'Decrease quantity'),
  increase: t('गिनती बढ़ाइए', 'संख्या वाढवा', 'Increase quantity'),
  address: t('डिलीवरी का पता', 'घरपोच पत्ता', 'Delivery address'),
  addressNext: t('पता चुनिए', 'पत्ता निवडा', 'Choose delivery address'),
  review: t('ऑर्डर जाँचिए', 'ऑर्डर तपासा', 'Review order'),
  method: t('भुगतान कैसे करेंगे?', 'पैसे कसे द्याल?', 'How would you like to pay?'),
  cash: t('सामान मिलने पर नकद', 'वस्तू आल्यावर रोख', 'Cash on delivery'),
  online: t('अभी यूपीआई से', 'आता यूपीआयने', 'UPI now'),
  place: t('ऑर्डर कीजिए', 'ऑर्डर द्या', 'Place order'),
  pay: t('सीखो पे खोलिए', 'शिका पे उघडा', 'Continue to Seekho Pay'),
  total: t('ऑर्डर का कुल', 'ऑर्डरची एकूण रक्कम', 'Order total'),
  itemsTotal: t('सामान की कीमत', 'वस्तूंची किंमत', 'Item subtotal'),
  deliveryFee: t('डिलीवरी शुल्क', 'घरपोच शुल्क', 'Delivery fee'),
  savedAddresses: t('सहेजे गए अभ्यास के पते', 'जतन केलेले सरावाचे पत्ते', 'Saved practice addresses'),
  deliveryStep: t('डिलीवरी', 'घरपोच', 'Delivery'),
  paymentStep: t('भुगतान', 'पेमेंट', 'Payment'),
  free: t('मुफ़्त डिलीवरी', 'मोफत घरपोच', 'Free delivery'),
  cashDue: t('अभी ₹0 · मिलने पर {total}', 'आता ₹0 · आल्यावर {total}', '₹0 now · {total} at delivery'),
  upiDue: t('सीखो पे में अभी {total}', 'शिका पेमध्ये आता {total}', '{total} now in Seekho Pay'),
  upiPaid: t('अभ्यास का यूपीआई भुगतान पूरा', 'यूपीआय पेमेंटचा सराव पूर्ण', 'Practice UPI payment complete'),
  done: t('अभ्यास का ऑर्डर हो गया', 'ऑर्डरचा सराव झाला', 'Practice order placed'),
  noOrder: t('अभ्यास में कोई सामान नहीं भेजा जाता।', 'सरावात कोणतीही वस्तू पाठवली जात नाही.', 'Practice only. No parcel will be sent.'),
  explain: t('{part} के बारे में सुनिए', '{part} याबद्दल ऐका', 'Hear about {part}'),
};

type Product = {
  name: Text; colours: Text; fulfilment: Text; price: number; previous: number; rating: Text; fabric: Text;
  delivery: Text; returns: Text; terms: string[];
};
export const products = {
  cotton: {
    colours: t('नीला या गुलाबी', 'निळा किंवा गुलाबी', 'Blue or rose'),
    fulfilment: t('3 दिन · नकद या यूपीआई', '3 दिवस · रोख किंवा यूपीआय', '3 days · Cash or UPI'),
    name: t('सूती साड़ी', 'सुती साडी', 'Cotton saree'), price: 499, previous: 649,
    rating: t('4.4 / 5 · 128 रेटिंग', '4.4 / 5 · 128 रेटिंग', '4.4 / 5 · 128 ratings'),
    fabric: t('शुद्ध कपास · 5.5 मीटर', 'शुद्ध कापूस · 5.5 मीटर', 'Pure cotton · 5.5 metres'),
    delivery: t('3 दिन में मुफ़्त डिलीवरी · नकद दे सकते हैं', '3 दिवसांत मोफत घरपोच · रोख देता येतील', 'Free delivery in 3 days · COD available'),
    returns: t('मिलने के 7 दिन तक वापसी · बिना पहने, टैग के साथ', 'मिळाल्यापासून 7 दिवसांत परत करा · न वापरलेली, टॅगसह', 'Return within 7 days of delivery · Unworn with tags'),
    terms: ['sari', 'saree', 'sadi', 'sarees', 'saris', 'suti', 'कॉटन', 'सूती', 'सुती', 'साड़ी', 'साडी', 'साड़ियाँ', 'साड्या'],
  },
  silk: {
    colours: t('जामुनी', 'जांभळा', 'Plum'),
    fulfilment: t('5 दिन · सिर्फ़ यूपीआई', '5 दिवस · फक्त यूपीआय', '5 days · UPI only'),
    name: t('सिल्क साड़ी', 'रेशमी साडी', 'Silk saree'), price: 799, previous: 999,
    rating: t('4.7 / 5 · 64 रेटिंग', '4.7 / 5 · 64 रेटिंग', '4.7 / 5 · 64 ratings'),
    fabric: t('रेशमी कपड़ा · 5.5 मीटर', 'रेशमी कापड · 5.5 मीटर', 'Silk fabric · 5.5 metres'),
    delivery: t('5 दिन में मुफ़्त डिलीवरी · केवल यूपीआई', '5 दिवसांत मोफत घरपोच · फक्त यूपीआय', 'Free delivery in 5 days · UPI only'),
    returns: t('खराब सामान की 7 दिन में बदली', 'खराब वस्तू 7 दिवसांत बदलून मिळेल', 'Replacement within 7 days for damaged items'),
    terms: ['sari', 'saree', 'sadi', 'sarees', 'saris', 'रेशम', 'साड़ी', 'साडी', 'साड़ियाँ', 'साड्या'],
  },
} satisfies Record<string, Product>;
export type ProductId = keyof typeof products;
export const productIds = Object.keys(products) as ProductId[];
export const currentProduct = (value: Value | undefined): ProductId => value === 'silk' ? 'silk' : 'cotton';

export function matchingProducts(query: string) {
  const normalize = (text: string) => text.normalize('NFKC').trim().toLowerCase();
  const words = normalize(query).split(/\s+/);
  return productIds.filter(id => {
    const product = products[id];
    const searchable = [...Object.values(product.name), ...product.terms].map(normalize);
    return words.every(word => searchable.some(term => term.includes(word)));
  });
}

const searchHelp = at(t(
  'यहाँ दो साड़ियाँ हैं। ऊपर खोज में क्रॉस दबाकर दोनों देखिए, या सूती साड़ी का सुझाव दबाइए।',
  'इथे दोन साड्या आहेत. वर शोधाच्या जागेत फुली दाबली की दोन्ही दिसतील. किंवा सुती साडीचा पर्याय दाबा.',
  'Our practice shop has two sarees. Tap the cross in the search box to see both, or tap the cotton saree suggestion.'
), 'search');

export const shopDetails = [
  ['rating', 'rating', t('पाँच में से चार दशमलव चार औसत है। पास में एक सौ अट्ठाईस लोगों की राय है।', 'पाचपैकी चार पूर्णांक चार ही सरासरी आहे. शेजारी एकशे अठ्ठावीस जणांनी गुण दिले आहेत.', 'Four point four is the average out of five. One hundred and twenty-eight people gave a rating. You can read reviews for more detail in a real shop.')],
  ['price', 'price', t('दाम चार सौ निन्यानवे रुपये है। कटा हुआ दाम पहले का है।', 'किंमत चारशे नव्याण्णव रुपये. काट मारलेली किंमत आधीची आहे.', 'The crossed-out price is the previous one. This saree costs four hundred and ninety-nine rupees.')],
  ['delivery', 'delivery', t('तीन दिन में मुफ़्त डिलीवरी है। सी ओ डी यानी सामान मिलने पर नकद दे सकते हैं।', 'तीन दिवसांत मोफत घरपोच. सी ओ डी म्हणजे साडी आल्यावर रोख देता येतील.', 'Delivery is free in three days. COD means you can pay cash when it arrives. Check whether this option is available for your address.')],
  ['returns', 'returns', t('मिलने के सात दिन तक इसे लौटा सकते हैं। तब तक पहनिए मत और टैग लगा रहने दीजिए।', 'मिळाल्यावर सात दिवसांत परत करता येईल. तोवर वापरू नका, टॅग तसाच ठेवा.', 'For this saree, you have seven days after delivery to return it. Keep it unworn with the tags on.')],
  ['details', 'fabric', t('साड़ी के विवरण में कपड़ा और लंबाई देखिए। ये साढ़े पाँच मीटर की सूती साड़ी है।', 'साडीच्या तपशिलात कापड आणि लांबी पाहा. ही साडेपाच मीटरची सुती साडी आहे.', 'In Product details, look for the fabric and length. This is cotton, five and a half metres long.')],
] as const satisfies readonly (readonly [Point, keyof typeof shop, Text])[];

const silkDetails: Record<typeof shopDetails[number][1], Text> = {
  rating: t('पाँच में से चार दशमलव सात औसत है। ये चौंसठ लोगों की राय है।', 'पाचपैकी चार पूर्णांक सात ही सरासरी आहे. चौसष्ट लोकांनी गुण दिले आहेत.', 'The average is four point seven stars out of five. The number beside it tells us that sixty-four people rated this saree.'),
  price: t('कटा हुआ दाम पुराना है। अभी सात सौ निन्यानवे रुपये लगेंगे। ये हमारे पाँच सौ रुपये से ज़्यादा है।', 'काट मारलेली किंमत आधीची आहे. आता सातशे नव्याण्णव रुपये लागतील. आपल्याला पाचशेच्या आत हवी आहे.', 'The crossed-out price is the old one. This saree costs seven hundred and ninety-nine rupees now, above our five hundred rupee budget.'),
  delivery: t('पाँच दिन में मुफ़्त डिलीवरी है। यहाँ सिर्फ़ यूपीआई चलेगा। साड़ी मिलने पर नकद नहीं दे सकते।', 'पाच दिवसांत मोफत घरपोच मिळेल. इथे फक्त यूपीआय चालतं. साडी आल्यावर रोख देता येणार नाहीत.', 'Delivery is free in five days. This one takes UPI only, so you cannot pay cash when it arrives.'),
  returns: t('अगर साड़ी खराब मिले तो सात दिन के अंदर बदलवा सकते हैं। यहाँ पैसे वापस करने की बात नहीं लिखी है।', 'साडी खराब आली तर सात दिवसांत बदलून मिळेल. इथे पैसे परत मिळतील असं लिहिलेलं नाही.', 'If this saree arrives damaged, you can ask for a replacement within seven days. A replacement means another saree. This listing does not promise a refund.'),
  fabric: t('लंबाई वही साढ़े पाँच मीटर है। कपड़े में फ़र्क है। ये रेशमी है और हमें सूती चाहिए।', 'लांबी तीच साडेपाच मीटर आहे. फरक कापडात आहे. ही रेशमी आहे आणि आपल्याला सुती हवी आहे.', 'Both sarees are five and a half metres long. Look at the fabric here. This one is silk and we are looking for cotton.'),
};

const comparison = at(t('ये रेशमी साड़ी पाँच सौ से महँगी है। यहाँ नकद नहीं दे सकते। अपनी सूती साड़ी के लिए सूची में लौटिए।', 'ही रेशमी साडी पाचशेपेक्षा महाग आहे. इथे रोख देता येत नाही. सुती साडीसाठी यादीत परत जा.', 'This silk saree is over budget and takes UPI only. Go back to the sarees to find the cotton one for our order.'), 'details');
const viewItem = t('नाम, कीमत और तारे तस्वीर के साथ हैं। विवरण खोलने से ऑर्डर नहीं होगा।', 'चित्रासोबत नाव, किंमत आणि तारे आहेत. तपशील उघडल्याने ऑर्डर होत नाही.', 'The name, price and rating sit beside the photo. You can open the details before deciding.');
const catalog = choice('product', shop.name, shop.results,
  productIds.map(id => option(id, products[id].name, products[id].rating, products[id].price)),
  tour(['search', t('ऊपर खोजने की जगह है। सूती साड़ी लिखिए या नीचे उसका सुझाव दबाइए।', 'वर शोधायची जागा आहे. सुती साडी लिहा किंवा खाली सूचना दाबा.', 'At the top is search. Type cotton saree or tap the matching suggestion below it.')],
    ['choices', viewItem]), shop.view);

const details = choice('colour', shop.name, shop.colour, [
  option('blue', t('नीला', 'निळा', 'Blue')), option('rose', t('गुलाबी', 'गुलाबी', 'Rose')),
], tour(...shopDetails.map(([point, , line]): [Point, Text] => [point, line]),
  ['choices', t('अब नीला रंग चुनिए।', 'आता निळा रंग निवडा.', 'Now choose blue.')],
  ['done', t('कार्ट में रखने से पैसे नहीं कटते।', 'कार्टमध्ये ठेवल्याने पैसे जात नाहीत.', 'Add to cart saves it for review. You haven’t paid yet.')]), shop.add,
    t('ठीक है, नीला ही रखते हैं। कार्ट में रख सकते हैं, अभी पेमेंट नहीं होगा।', 'निळा रंग निवडला. कार्टमध्ये ठेवल्याने पैसे जात नाहीत.', 'Blue it is. Adding it to the cart won’t charge you.'));

const cashLine = at(t('साड़ी मिलने पर नकद देना होगा। ऑर्डर करने के लिए नीचे दबाइए।', 'साडी आल्यावर रोख द्यायचे. ऑर्डर देण्यासाठी खाली दाबा.', 'You would pay in cash at delivery. Tap Place order when you are happy with the details.'), 'done');
const upiLine = at(t('सीखो पे खोलकर दुकान का नाम और रकम जाँचेंगे।', 'शिका पे उघडून दुकानाचं नाव आणि रक्कम तपासूया.', 'Continue to Seekho Pay to check the shop name and total before paying.'), 'done');
const method = choice('method', shop.review, shop.method, [option('cod', shop.cash), option('upi', shop.online)], tour(
  ['details', t('पहले सामान, गिनती, पता और कुल दाम मिलाइए।', 'वस्तू, संख्या, पत्ता आणि रक्कम तपासा.', 'Before ordering, check the item, quantity, delivery address and total.')],
  ['cash', t('नकद चुनेंगे तो साड़ी मिलने पर पैसे देंगे। अभी पिन नहीं लगेगा।', 'रोख निवडल्यास साडी आल्यावर पैसे द्या. पिन लागत नाही.', 'With cash on delivery you pay when the parcel arrives. There is no PIN for this option.')],
  ['online', t('यूपीआई चुनेंगे तो अभी सीखो पे में भुगतान का अभ्यास होगा।', 'यूपीआय निवडल्यास आत्ताच शिका पेमध्ये सराव करूया.', 'With UPI you practise paying now in Seekho Pay. Both choices are available for this lesson.')]
));

const picks: ChooseStep[] = [
  { ...catalog, says: { searchHelp }, guidance: { ...catalog.guidance, right: [at(viewItem, 'choices')] } },
  { ...details, guidance: { ...details.guidance, unavailable: [comparison] },
    says: Object.fromEntries(shopDetails.flatMap(([point, key, line]) => [
      [key, at(line, point)], [`silk-${key}`, at(silkDetails[key], point)],
    ])) },
  choice('quantity', shop.cart, shop.quantity, [option('1', t('1 साड़ी', '1 साडी', '1 saree')), option('2', t('2 साड़ियाँ', '2 साड्या', '2 sarees'))], tour(
    ['details', t('कार्ट में रंग और सामान जाँचिए।', 'कार्टमध्ये रंग आणि वस्तू तपासा.', 'Check the item and colour in your cart.')],
    ['choices', t('हमें एक साड़ी चाहिए। गिनती चुनते ही कुल दाम बदलेगा।', 'आपल्याला एक साडी हवी आहे. संख्या निवडताच एकूण किंमत बदलेल.', 'We need one saree. The total changes when you select the quantity.')],
    ['price', t('यहाँ डिलीवरी मुफ़्त है। नीचे कुल रकम देखिए।', 'इथे घरपोच मोफत आहे. खाली एकूण रक्कम पाहा.', 'Delivery is free. The order total is shown below.')]), shop.addressNext,
    t('अब एक साड़ी है। चलिए, पता देख लें।', 'आता एक साडी आहे. पत्ता बघूया.', 'One saree in the cart. Let’s check the address.')),
  choice('delivery', shop.address, shop.address, [
    option('office', t('दफ़्तर', 'ऑफिस', 'Office'), t('कक्ष 8 · बाज़ार रोड', 'खोली 8 · बाजार मार्ग', 'Room 8 · Market Road')),
    option('home', t('घर', 'घर', 'Home'), t('मकान 12 · गुलाब नगर', 'घर 12 · गुलाब नगर', 'House 12 · Gulab Nagar')),
  ], at(t('पता पहले से लिखा हो तब भी देख लीजिए। घर का अभ्यास पता चुनिए।', 'पत्ता आधीच दिसत असला तरी तपासा. घरचा सराव पत्ता निवडा.', 'Check the address even when it’s saved. Select the practice Home address so the parcel goes there.'), 'choices'), shop.review,
    t('हाँ, घर का ही पता है। ऑर्डर से पहले एक बार सब चेक कर लें।', 'घरचा पत्ता आहे. ऑर्डर देण्याआधी सगळं बघूया.', 'That’s the home address. We can still check everything before ordering.')),
  { ...method, says: { cod: cashLine, upi: upiLine } },
];
const confirm = tour(
  ['details', t('दुकान का नाम और कुल रकम ऑर्डर से मिलाइए।', 'दुकानचं नाव आणि एकूण रक्कम ऑर्डरशी जुळते का ते पाहा.', 'Check that the shop name and amount match your order.')],
  ['done', t('सही हो तो आगे बढ़िए। सिर्फ़ दिखाया हुआ अभ्यास पिन इस्तेमाल कीजिए।', 'जुळत असेल तर पुढे जा. फक्त दाखवलेला सराव पिन वापरा.', 'If they match, continue with only the practice PIN shown on the next screen.')]
);
const receipt = at(t('ऑर्डर का अभ्यास हो गया। असली ऐप में मेरे ऑर्डर में डिलीवरी और वापसी देख सकते हैं।', 'ऑर्डरचा सराव झाला. खऱ्या ॲपमध्ये माझ्या ऑर्डरमध्ये घरपोच आणि परतावा पाहता येतो.', 'Practice order placed. On a real app, look in My Orders to track delivery or start a return.'), 'tick');
const goal = t('एक नीली सूती साड़ी घर पर मँगाइए। कुल ₹500 तक।', 'एक निळी सुती साडी घरी मागवा. एकूण ₹500 पर्यंत.', 'Order one blue cotton saree to Home for ₹500 or less.');

const chooseApp = at(t('कुल रकम देख लीजिए। | सीखो पे दबाएँ, फिर नाम और रकम मिलाएँगे।', 'एकूण रक्कम पाहा. | शिका पे दाबा, मग नाव आणि रक्कम पाहूया.', 'Check the total. | Tap Seekho Pay. We’ll check the name and amount there.'), 'details', 'done');
export const merchantPay: import('@/recipe/types').PayStep = { id: 'pay', kind: 'pay' as const, title: shop.pay, hint: chooseApp, guidance: { welcome: [chooseApp] } };

export const shopping: Recipe = {
  id: 'shopping', appName: shop.name, picture: 'shopping',
  purchase: { total: products.cotton.price, priceField: 'product', quantityField: 'quantity' },
  route: { from: payName, to: shop.name },
  goal: {
    short: goal,
    wants: { product: 'cotton', colour: 'blue', quantity: '1', delivery: 'home' },
    facts: [{ label: shop.lesson, value: goal }],
    line: catalog.hint,
  },
  rules: [
    rule('product', t('ये सिल्क है और पाँच सौ से महँगी है। सूती वाली देखिए।', 'ही रेशमी आहे आणि पाचशेपेक्षा जास्त आहे. सुती साडी पाहा.', 'That one is silk and over budget. Look for cotton at four hundred and ninety-nine rupees.')),
    rule('colour', t('ये गुलाबी है। नीले रंग पर दबाइए।', 'हा गुलाबी आहे. निळा रंग निवडा.', 'That’s rose. Tap blue to switch colours.')),
    rule('quantity', t('दो का दाम बजट से ज़्यादा होगा। एक चुनिए।', 'दोन्हींची किंमत जास्त होईल. एक निवडा.', 'Two sarees cost nine hundred and ninety-eight rupees. Choose one to stay within budget.')),
    rule('delivery', t('इससे साड़ी दफ़्तर जाएगी। घर वाला पता चुनिए।', 'यामुळे साडी ऑफिसला जाईल. घरचा पत्ता निवडा.', 'That sends it to the office. Choose Home for this delivery.')),
  ],
  steps: [
    ...picks,
    merchantPay,
    { id: 'confirm', kind: 'confirm', title: payName, hint: confirm, guidance: { welcome: [confirm] } },
    ...upi.steps.filter(step => step.kind === 'pin'),
    { id: 'receipt', kind: 'receipt', title: shop.done, hint: receipt, guidance: { welcome: [receipt] } },
  ],
  variations: [{ id: 'plain', initial: {} }],
};
