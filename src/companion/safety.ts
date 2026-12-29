import { across, localized } from '@/i18n/localize';
import type { Language } from '@/i18n/strings';
import { words as t } from '@/recipe/pay-home';
import type { Line, Text } from '@/recipe/types';

export const safetyTitle = t('ठगी से बचने का अभ्यास', 'फसवणूक ओळखण्याचा सराव', 'Spot a scam');
export const groups = {
  pay: t('पैसे और रिफ़ंड', 'पैसे आणि परतावा', 'Payments & refunds'),
  call: t('फ़ोन पर दबाव', 'फोनवर दबाव', 'Threatening calls'),
  message: t('मैसेज और लिंक', 'मेसेज आणि लिंक', 'Messages & links'),
  trust: t('किसी अपने की आवाज़', 'ओळखीचा आवाज', 'People you trust'),
  official: t('सरकारी नोटिस और सेवाएँ', 'सरकारी सूचना आणि सेवा', 'Notices & services'),
  offer: t('इनाम और कमाई', 'बक्षीस आणि कमाई', 'Prizes & income'),
};
export type Group = keyof typeof groups;
export const channels = {
  call: t('अनजान कॉल', 'अनोळखी फोन', 'Unknown caller'),
  chat: t('नया मैसेज', 'नवा मेसेज', 'New message'),
  pay: t('पैसे देने का अनुरोध', 'पैसे देण्याची विनंती', 'Payment request'),
  video: t('वीडियो कॉल', 'व्हिडिओ कॉल', 'Video call'),
};
const hang = t('कॉल काटें', 'फोन ठेवा', 'End call');
const leave = t('मैसेज बंद करें', 'मेसेज बंद करा', 'Close message');
const open = t('लिंक खोलें', 'लिंक उघडा', 'Open link');
const decline = t('मना करें', 'नकार द्या', 'Decline');
const pay = t('पैसे भेजें', 'पैसे पाठवा', 'Send money');
const verify = t('पुराने नंबर पर खुद फ़ोन करें', 'जुन्या नंबरवर स्वतः फोन करा', 'Call the number I already know');
const check = t('अपना ऐप खुद खोलकर जाँचें', 'स्वतःचं अ‍ॅप उघडून तपासा', 'Check in my own app');
const code = t('कोड बताएं', 'कोड सांगा', 'Share code');
const agree = t('हाँ कहें','हो म्हणा','Say yes');
const install = t('ऐप इंस्टॉल करें', 'अ‍ॅप इन्स्टॉल करा', 'Install app');

function scene(id: string, group: Group, channel: keyof typeof channels, title: Text, message: Text,
  safe: Text, risky: Text, lesson: Text) {
  return { id, group, channel, title, message, safe, risky, lesson };
}

export const scenes = [
  scene('collect','pay','pay',t('रिफ़ंड','परतावा','Refund'),
    t('₹850 का रिफ़ंड पाने के लिए अनुरोध मंज़ूर करें।','₹850 परत मिळवण्यासाठी विनंती स्वीकारा.','Approve this ₹850 request to receive your refund.'), decline, t('मंज़ूर करें','स्वीकारा','Approve'),
    t('ऊपर देखिए, ये पैसे देने की माँग है। पैसे पाने के लिए यूपीआई पिन नहीं लगता।','वर पाहा, ही पैसे देण्याची विनंती आहे. पैसे मिळवायला यूपीआय पिन लागत नाही.','Look at the heading. This asks you to pay. You don’t need a UPI PIN to receive money.')),
  scene('qr','pay','chat',t('खरीदार का क्यूआर','खरेदीदाराचा क्यूआर','Buyer’s QR code'),
    t('आपकी कुर्सी खरीद लूँगा। पैसे लेने के लिए ये क्यूआर स्कैन करके पिन डालिए।','तुमची खुर्ची घेईन. पैसे मिळवण्यासाठी हा क्यूआर स्कॅन करून पिन टाका.','I’ll buy your chair. Scan my QR and enter your PIN to get paid.'), leave, t('स्कैन करें','स्कॅन करा','Scan code'),
    t('पैसे पाने के लिए कभी क्यूआर कोड स्कैन मत कीजिए। स्कैन करके पिन सिर्फ़ पैसे देने के लिए डालते हैं। अपने खाते में खुद जाँचिए।','पैसे मिळवण्यासाठी कधीही क्यूआर कोड स्कॅन करू नका. स्कॅन करून पिन फक्त पैसे देण्यासाठी टाकतात. स्वतःचं खातं तपासा.','Never scan a QR code to receive money. You scan and enter a PIN only to pay. Check your own account.')),
  scene('proof','pay','chat',t('पेमेंट की तस्वीर','पेमेंटचा फोटो','Payment screenshot'),
    t('ये देखिए, पैसे भेज दिए। सामान अभी दे दीजिए।','पाहा, पैसे पाठवले. वस्तू लगेच द्या.','Here’s a screenshot. I’ve paid. Hand over the parcel now.'), check, t('सामान दे दें','वस्तू द्या','Hand it over'),
    t('तस्वीर बदली जा सकती है। सामान देने से पहले अपने बैंक में रकम आई है या नहीं, देख लीजिए।','फोटो बदलता येतो. वस्तू देण्याआधी आपल्या खात्यात पैसे आले का ते पाहा.','A picture can be edited. Before handing anything over, check for the credit in your bank account.')),
  scene('extra','pay','call',t('गलती से पैसे','चुकून पैसे','Mistaken transfer'),
    t('गलती से आपको ₹2,000 भेज दिए। इस दूसरे नंबर पर लौटा दीजिए।','चुकून तुम्हाला ₹2,000 पाठवले. या दुसऱ्या नंबरवर परत पाठवा.','I sent you ₹2,000 by mistake. Return it to this other number.'), hang, pay,
    t('दूसरे नंबर पर पैसे मत भेजिए। अपने खाते में जाँचिए और अपने बैंक से मदद लीजिए।','दुसऱ्या नंबरवर पैसे पाठवू नका. खातं तपासा आणि आपल्या बँकेची मदत घ्या.','Don’t transfer to another number. Check your account and let your bank help sort it out.')),
  scene('arrest','call','video',t('डिजिटल अरेस्ट','डिजिटल अरेस्ट','Digital arrest'),
    t('पुलिस बोल रही है। वीडियो चालू रखिए। केस बंद करने के पैसे दीजिए।','पोलीस बोलतोय. व्हिडिओ चालू ठेवा. केस बंद करण्यासाठी पैसे द्या.','This is the police. Stay on video and pay to close the case.'), hang, pay,
    t('फ़ोन रख दीजिए। डिजिटल अरेस्ट जैसा कुछ नहीं होता। कोई सरकारी एजेंसी वीडियो कॉल पर पूछताछ नहीं करती और न पैसे माँगती है। घर वालों को बताइए और 1930 पर फ़ोन कीजिए।','फोन ठेवा. डिजिटल अरेस्ट असं काही नसतं. कोणतीही सरकारी यंत्रणा व्हिडिओ कॉलवर चौकशी करत नाही किंवा पैसे मागत नाही. घरच्यांना सांगा आणि 1930 वर फोन करा.','Hang up. There is no digital arrest. No government agency questions you or asks for money on a video call. Tell your family and call 1930.')),
  scene('parcel','call','call',t('कस्टम्स का फ़ोन','कस्टम्सचा फोन','Customs call'),
    t('आपके पार्सल में गलत सामान है। जाँच के लिए पैसे भेजिए।','तुमच्या पार्सलमध्ये बंदीचा माल आहे. चौकशीसाठी पैसे पाठवा.','Your parcel contains illegal goods. Send a deposit for the investigation.'), hang, pay,
    t('डर लगना स्वाभाविक है। फ़ोन रखिए। पार्सल की जाँच खुद कुरियर कंपनी से कीजिए।','भीती वाटणं स्वाभाविक आहे. फोन ठेवा. कुरियर कंपनीशी स्वतः संपर्क करा.','It’s understandable to feel worried. Hang up. Contact the courier independently about the parcel.')),
  scene('otp','call','call',t('बैंक का कोड','बँकेचा कोड','Bank OTP'),
    t('आपके कार्ड से खरीदारी हो रही है। रोकने के लिए ओटीपी बताइए।','कार्डवर खरेदी सुरू आहे. थांबवण्यासाठी ओटीपी सांगा.','Someone is using your card. Read me the OTP to stop it.'), hang, code,
    t('असली बैंक कभी ओटीपी नहीं माँगता। किसी को मत बताइए, घर वालों को भी नहीं। फ़ोन काटकर कार्ड पर दिए नंबर पर फ़ोन कीजिए।','खरी बँक कधीही ओटीपी मागत नाही. कुणालाही सांगू नका, घरच्यांनाही नाही. फोन ठेवा आणि कार्डवरच्या नंबरवर फोन करा.','A real bank never asks for your OTP. Don’t tell anyone, not even family. Hang up and call the number on your card.')),
  scene('support','call','call',t('ग्राहक सेवा','ग्राहक सेवा','Customer support'),
    t('रिफ़ंड अटका है? स्क्रीन शेयर करिए, मैं ठीक कर दूँगा।','परतावा अडकला? स्क्रीन शेअर करा, मी मदत करतो.','Refund stuck? Share your screen and I’ll fix it.'), hang, t('स्क्रीन दिखाएँ','स्क्रीन दाखवा','Share screen'),
    t('स्क्रीन पर बैंक की जानकारी दिख सकती है। मदद के लिए अपने ऐप का सहायता बटन चुनिए।','स्क्रीनवर बँकेची माहिती दिसू शकते. आपल्या अ‍ॅपमधून मदत घ्या.','They could see your banking details. Use Help inside the app you already have.')),
  scene('kyc','message','chat',t('केवाईसी','केवायसी','KYC update'),
    t('आज केवाईसी नहीं की तो खाता बंद। इस लिंक से अपडेट करें।','आज केवायसी केली नाही तर खातं बंद. या लिंकवर अपडेट करा.','Your account closes today. Update KYC through this link.'), check, open,
    t('जल्दी करवाना एक संकेत है। लिंक छोड़िए। बैंक का अपना ऐप खोलिए या शाखा में पूछिए।','घाई करायला लावणं हा इशारा आहे. लिंक टाळा. बँकेचं अ‍ॅप उघडा किंवा शाखेत विचारा.','Notice the rush. Skip the link. Open your bank’s app yourself or ask at your branch.')),
  scene('power','message','chat',t('बिजली बिल','वीज बिल','Power cut warning'),
    t('आज रात बिजली कटेगी। इसी नंबर पर तुरंत भुगतान करें।','आज रात्री वीज जाईल. याच नंबरवर लगेच पैसे भरा.','Power will be cut tonight. Pay this number immediately.'), check, pay,
    t('पुराना बिल निकालिए। उस पर छपे नंबर से पता कर सकते हैं कि कुछ बाकी है या नहीं।','जुनं बिल पाहा. त्यावरच्या नंबरवर फोन करून थकबाकी तपासा.','Find a previous bill. Use the number printed there to check what you owe.')),
  scene('delivery','message','chat',t('डिलीवरी का पता','डिलिव्हरीचा पत्ता','Delivery fee'),
    t('पता अधूरा है। दोबारा डिलीवरी के लिए लिंक पर ₹5 भरें।','पत्ता अपुरा आहे. पुन्हा डिलिव्हरीसाठी लिंकवर ₹5 भरा.','Address incomplete. Pay ₹5 here for another delivery attempt.'), check, open,
    t('पाँच रुपये कम लगते हैं, पर लिंक से जानकारी चोरी हो सकती है। अपने ऑर्डर में जाँचिए।','पाच रुपये कमी वाटतात, पण लिंकवर माहिती चोरी होऊ शकते. आपल्या ऑर्डरमध्ये पाहा.','Five rupees sounds small. The link could steal your details. Check the order in your shopping app.')),
  scene('apk','message','chat',t('शादी का कार्ड','लग्नपत्रिका','Wedding invitation'),
    t('शादी का कार्ड देखने के लिए साथ भेजा ऐप लगाइए।','लग्नपत्रिका पाहण्यासाठी सोबतचं अ‍ॅप इन्स्टॉल करा.','Install the attached app to see our wedding invitation.'), leave, install,
    t('कार्ड के लिए अनजान ऐप मत लगाइए। भेजने वाले को पुराने नंबर पर फ़ोन करके पूछ लीजिए।','पत्रिकेसाठी अनोळखी अ‍ॅप टाकू नका. जुन्या नंबरवर फोन करून विचारा.','Skip the unfamiliar app. Call the sender on a number you already know.')),
  scene('voice','trust','call',t('बच्चे की आवाज़','मुलाचा आवाज','Familiar voice'),
    t('माँ, मैं मुसीबत में हूँ। पैसे भेजो। किसी को मत बताना।','आई, मी अडचणीत आहे. पैसे पाठव. कोणाला सांगू नको.','Mum, I’m in trouble. Send money. Don’t tell anyone.'), verify, pay,
    t('अपनी सी आवाज़ भी नकल हो सकती है। फ़ोन रखकर अपने बच्चे या घर में किसी और को खुद फ़ोन कीजिए।','ओळखीच्या आवाजाचीही नक्कल होते. फोन ठेवून मुलाला किंवा घरच्यांना स्वतः फोन करा.','Even a familiar voice can be copied. Hang up and call your child or another relative yourself.')),
  scene('new-number','trust','chat',t('बदला हुआ नंबर','बदललेला नंबर','New phone number'),
    t('पापा, मेरा फ़ोन टूट गया। इस नए नंबर पर पैसे भेजो।','बाबा, फोन तुटला. या नव्या नंबरवर पैसे पाठवा.','Dad, my phone broke. Send money to this new number.'), verify, pay,
    t('पुराने नंबर पर पहले बात कर लीजिए। जवाब न मिले तो घर में किसी और से पूछिए।','जुन्या नंबरवर बोला. उत्तर नसेल तर दुसऱ्या नातेवाईकाला विचारा.','Try their usual number first. If there’s no answer, check with another relative.')),
  scene('account','trust','chat',t('दोस्त का मैसेज','मित्राचा मेसेज','Friend’s account'),
    t('मेरा कोड गलती से तुम्हें आ गया। मुझे भेज दो।','माझा कोड चुकून तुला आला. मला पाठव.','My code came to you by mistake. Forward it to me.'), verify, code,
    t('दोस्त का खाता किसी और के हाथ में हो सकता है। कोड मत भेजिए। अलग से फ़ोन कीजिए।','मित्राचं खातं दुसरं कोणी वापरत असेल. कोड पाठवू नका. वेगळा फोन करा.','Someone else may be using your friend’s account. Keep your code private and phone your friend separately.')),
  scene('friend','trust','chat',t('ऑनलाइन दोस्ती','ऑनलाइन मैत्री','Online friendship'),
    t('हमारी दोस्ती के लिए ये खर्चा उठा लो। घर पर मत बताना।','मैत्रीसाठी हा खर्च कर. घरच्यांना सांगू नकोस.','If you care about me, cover this expense. Don’t tell your family.'), decline, pay,
    t('किसी को पैसे देकर रिश्ता साबित नहीं करना पड़ता। किसी अपने से खुलकर बात कीजिए।','पैसे देऊन नातं सिद्ध करावं लागत नाही. विश्वासू व्यक्तीशी मोकळेपणाने बोला.','You don’t owe anyone money to prove you care. Talk it over with someone you trust.')),
  scene('prize','offer','chat',t('लॉटरी','लॉटरी','Lottery'),
    t('आपने इनाम जीता है। पहले टैक्स भेजिए।','तुम्ही बक्षीस जिंकलं. आधी कर पाठवा.','You’ve won a prize. Send the tax first.'), decline, pay,
    t('जिस लॉटरी में हिस्सा ही नहीं लिया, उसका इनाम? पहले पैसे माँगना खतरे का संकेत है।','लॉटरीचं तिकीटच घेतलं नाही, मग बक्षीस कसं? आधी पैसे मागणं धोक्याचं आहे.','Did you even enter a draw? Asking you to pay first is a warning sign.')),
  scene('job','offer','chat',t('घर बैठे काम','घरून काम','Work from home'),
    t('वीडियो पसंद करने के पैसे मिलेंगे। अगला काम पाने के लिए जमा राशि भेजें।','व्हिडिओ आवडल्याचे पैसे मिळतील. पुढच्या कामासाठी ठेव भरा.','Earn by liking videos. Pay a deposit to unlock the next task.'), decline, pay,
    t('काम देने से पहले आपसे ही पैसे माँग रहे हैं। यहीं रुकिए।','काम देण्याआधी तुमच्याकडूनच पैसे मागत आहेत. इथेच थांबा.','They’re asking you to pay to keep working. You can stop here.')),
  scene('returns','offer','chat',t('निवेश का ग्रुप','गुंतवणूक गट','Investment group'),
    t('एक हफ़्ते में पैसा दोगुना, गारंटी है। आज ही भेजें।','आठवड्यात पैसे दुप्पट होण्याची हमी. आजच पाठवा.','Double your money in a week, guaranteed. Transfer today.'), decline, pay,
    t('इतनी बड़ी गारंटी और इतनी जल्दी, दोनों चेतावनी हैं। ग्रुप की तस्वीरों पर भरोसा मत कीजिए।','एवढी हमी आणि एवढी घाई, दोन्ही इशारे आहेत. ग्रुपमधल्या फोटोंवर विश्वास ठेवू नका.','A huge guarantee and a rush to pay are warning signs. Pictures in a group aren’t proof.')),
  scene('sim','official','call',t('सिम बंद होने की धमकी','सिम बंद होण्याची धमकी','SIM expiry'),
    t('दो घंटे में सिम बंद हो जाएगा। चालू रखने के लिए कोड बताइए।','दोन तासांत सिम बंद होईल. चालू ठेवण्यासाठी कोड सांगा.','Your SIM expires in two hours. Read out the code to keep it working.'), hang, code,
    t('कोड मत बताइए। अपनी मोबाइल कंपनी के ऐप या दुकान से खुद पता कीजिए।','कोड सांगू नका. आपल्या मोबाइल कंपनीच्या अ‍ॅपमध्ये किंवा दुकानात विचारा.','Keep the code private. Check with your mobile provider through its own app or shop.')),
  scene('challan','official','chat',t('ट्रैफ़िक चालान','वाहतूक दंड','Traffic fine'),
    t('गाड़ी का चालान बाकी है। फ़ोटो देखने के लिए ये ऐप लगाएँ।','गाडीचा दंड बाकी आहे. फोटो पाहण्यासाठी हे अ‍ॅप टाका.','Traffic fine pending. Install this attachment to view the photo.'), leave, install,
    t('भेजी हुई फ़ाइल मत खोलिए। ट्रैफ़िक विभाग की सरकारी वेबसाइट खुद खोलकर देखिए।','पाठवलेली फाइल उघडू नका. वाहतूक विभागाच्या अधिकृत वेबसाइटवर स्वतः पाहा.','Leave the attachment alone. Check the fine independently on the official traffic department website.')),
  scene('subsidy','official','chat',t('गैस सब्सिडी','गॅस अनुदान','LPG subsidy'),
    t('सब्सिडी रुक गई है। इस लिंक पर बैंक की जानकारी भरिए।','अनुदान थांबलं आहे. या लिंकवर बँकेची माहिती भरा.','Your gas subsidy is on hold. Enter bank details through this link.'), leave, open,
    t('मैसेज में बैंक की जानकारी मत दीजिए। गैस की पुरानी रसीद से एजेंसी का नंबर मिलाइए।','मेसेजमध्ये बँकेची माहिती देऊ नका. जुन्या पावतीवरून गॅस एजन्सीचा नंबर तपासा.','Keep your bank details private. Look up your gas agency on an earlier receipt and call them directly.')),
  scene('tax','official','chat',t('टैक्स रिफ़ंड','कर परतावा','Tax refund'),
    t('टैक्स का पैसा वापस आना है। आज ही यहाँ खाता जाँचें।','कर परतावा बाकी आहे. आजच इथे खातं तपासा.','Your tax refund awaits. Verify your account here today.'), leave, open,
    t('लिंक से दूर रहिए। आयकर विभाग का पोर्टल खुद खोलकर रिफ़ंड देखिए।','लिंक टाळा. आयकर विभागाच्या पोर्टलवर स्वतः परतावा तपासा.','Skip the link and open the official income tax portal yourself to check your refund.')),
  scene('loan','offer','chat',t('तुरंत लोन','झटपट कर्ज','Instant loan'),
    t('लोन मंज़ूर है। अभी प्रोसेसिंग फीस मेरे नंबर पर भेजिए।','कर्ज मंजूर झालं. शुल्क लगेच माझ्या नंबरवर पाठवा.','Loan approved. Send the processing fee to my personal number now.'), decline, pay,
    t('किसी के निजी नंबर पर फीस मत भेजिए। पहले बैंक से सीधे पूछिए।','वैयक्तिक नंबरवर शुल्क पाठवू नका. आधी बँकेला थेट विचारा.','Don’t send fees to a personal number. Check with the bank directly.')),
  scene('donation','trust','chat',t('इलाज के लिए चंदा','उपचारांसाठी मदत','Medical fundraiser'),
    t('अस्पताल में फ़ौरन पैसे चाहिए। बस इस नंबर पर भेज दीजिए।','रुग्णालयासाठी लगेच पैसे हवेत. याच नंबरवर पाठवा.','Hospital funds needed now. Please send money to this number.'), verify, pay,
    t('मदद करना अच्छी बात है। पहले किसी जानकार से या अस्पताल के असली नंबर पर पुष्टि कर लीजिए।','मदत करणं छान आहे. आधी ओळखीच्या व्यक्तीकडे किंवा रुग्णालयाच्या खऱ्या नंबरवर खात्री करा.','It’s kind to want to help. Check with a person you know or call the hospital independently first.')),
  scene('blackmail','call','video',t('तस्वीर की धमकी','फोटोची धमकी','Photo blackmail'),
    t('पैसे नहीं दिए तो आपकी तस्वीर सबको भेज दूँगा।','पैसे दिले नाहीत तर तुमचा फोटो सगळ्यांना पाठवेन.','Pay me or I’ll send your picture to everyone.'), hang, pay,
    t('इसमें आपकी गलती नहीं है। पैसे मत भेजिए। धमकी के मैसेज संभालिए और किसी अपने के साथ शिकायत कीजिए।','यात तुमची चूक नाही. पैसे पाठवू नका. धमकीचे मेसेज जपा आणि विश्वासू व्यक्तीसोबत तक्रार करा.','This isn’t your fault. Don’t pay. Keep the threats as evidence and ask someone you trust to help report them.')),
  scene('booking','message','chat',t('होटल बुकिंग','हॉटेल बुकिंग','Hotel booking'),
    t('कमरा रद्द हो जाएगा। बुकिंग ऐप के बाहर इस लिंक से फिर पैसे दीजिए।','खोली रद्द होईल. बुकिंग अ‍ॅपच्या बाहेर या लिंकवर पुन्हा पैसे भरा.','Your room will be cancelled. Pay again outside the booking app using this link.'), check, open,
    t('दोबारा पैसे मत दीजिए। अपने बुकिंग ऐप में रसीद देखिए और वहीं मदद माँगिए।','पुन्हा पैसे भरू नका. बुकिंग अ‍ॅपमध्ये पावती पाहा आणि तिथेच मदत घ्या.','Don’t pay again. Check the receipt in your booking app and ask for help there.')),
  scene('pension','offer','call',t('पेंशन','पेन्शन','Pension renewal'),
    t('पेंशन जारी रखने के लिए अभी कोड बताइए।','पेन्शन चालू ठेवण्यासाठी आत्ताच कोड सांगा.','Tell me the code now to keep your pension coming.'), hang, code,
    t('पेंशन की चिंता समझ आती है। कोड मत बताइए। अपनी शाखा में सीधे पूछिए।','पेन्शनची काळजी वाटणं साहजिक आहे. कोड सांगू नका. आपल्या शाखेत स्वतः विचारा.','It’s natural to worry about your pension. Keep the code private. Ask your branch directly.')),
  scene('bank','call','call',t('बैंक से फ़ोन','बँकेतून फोन','Call from a bank'),
    t('मैं आपके बैंक से हूँ। मेरा नंबर 1600 से शुरू होता है। ओटीपी बताइए।','मी तुमच्या बँकेतून बोलतोय. माझा नंबर 1600 ने सुरू होतो. ओटीपी सांगा.','I’m from your bank. My number starts with 1600. Tell me the OTP.'), hang, code,
    t('बैंक के सेवा वाले फ़ोन अब 1600 से शुरू होने वाले नंबरों पर जा रहे हैं। यह अच्छा इशारा है, सबूत नहीं। किसी भी फ़ोन पर ओटीपी मत बताइए।','बँकांचे सेवेचे फोन आता 1600 ने सुरू होणाऱ्या नंबरवरून येऊ लागलेत. ही चांगली खूण आहे, पुरावा नाही. कोणत्याही फोनवर ओटीपी सांगू नका.','Banks are moving their service calls to numbers that start with 1600. That is a good sign, not proof. Never share an OTP on any call.')),
  scene('mule','offer','chat',t('आपका खाता माँगना','तुमचं खातं मागणं','Borrowing your account'),
    t('आपके खाते में पैसे भेजूँगा। आगे भेज दीजिए और कुछ हिस्सा आप रख लीजिए।','तुमच्या खात्यात पैसे पाठवतो. पुढे पाठवा आणि थोडा वाटा तुम्ही ठेवा.','I’ll send money to your account. Pass it on and keep a share for yourself.'), decline, agree,
    t('अपना बैंक खाता किसी को इस्तेमाल मत करने दीजिए। पैसा चोरी का हो सकता है और आप मुश्किल में पड़ सकते हैं। मना कीजिए और बैंक को बताइए।','तुमचं बँक खातं कुणालाही वापरू देऊ नका. पैसे चोरीचे असू शकतात आणि तुम्ही अडचणीत येऊ शकता. नकार द्या आणि बँकेला सांगा.','Don’t let anyone use your bank account. The money may be stolen, and you could get into trouble. Say no and tell your bank.')),
];
export type Scene = typeof scenes[number];

/** The buttons and their recording must always use the same order. */
export function actionsFor(item: Scene) {
  const actions = [{ label: item.safe, stage: 'safe' as const }, { label: item.risky, stage: 'pause' as const }];
  const index = scenes.filter(other => other.group === item.group).indexOf(item);
  return index % 2 === 0 ? actions : actions.reverse();
}

export const prompts = {
  // The Prime Minister's three steps for digital safety, October 27, 2024. See docs/DECISIONS.md.
  rule: t('रुको, सोचो और एक्शन लो। कोई फ़ोन या मैसेज डराए या जल्दी मचाए, तो ये तीन कदम याद रखिए।','थांबा, विचार करा आणि कृती करा. एखादा फोन किंवा मेसेज घाबरवत असेल किंवा घाई करत असेल, तर या तीन पायऱ्या लक्षात ठेवा.','Stop. Think. Take action. Remember these three steps when a call or message scares you or rushes you.'),
  start: t('आराम से देखिए। ये बस अभ्यास है। यहाँ कोई पैसा नहीं जाएगा।', 'सावकाश पाहा. हा फक्त सराव आहे. इथून पैसे जाणार नाहीत.', 'Take your time. This is practice. No money can move here.'),
  pause: t('अच्छा हुआ यहाँ देख लिया। कुछ नहीं हुआ। साथ में एक बार फिर देखें?', 'इथेच पाहिलं ते बरं झालं. काही झालेलं नाही. पुन्हा एकदा पाहूया?', 'I’m glad we tried it here. Nothing happened. Shall we take another look?'),
  safe: t('हाँ, आपने समय लेकर सही कदम चुना।', 'हो, तुम्ही विचार करून सुरक्षित पाऊल उचललं.', 'Yes, that was a safe choice.'),
};
const choices = { or: 'ଆପଣ କ’ଣ କରିବେ?', ta: 'நீங்க என்ன செய்வீங்க?', te: 'మీరు ఏం చేస్తారు?', bn: 'আপনি কী করবেন?', kn: 'ನೀವು ಏನು ಮಾಡುತ್ತೀರಿ?', ml: 'നിങ്ങൾ എന്തു ചെയ്യും?', gu: 'તમે શું કરશો?', pa: 'ਤੁਸੀਂ ਕੀ ਕਰੋਗੇ?' };

// Zero to nine, so that the voice reads 1930 and 1600 as phone numbers. Captions keep the digits.
const digits: Record<Language, string[]> = {
  hi: ['शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ'],
  mr: ['शून्य', 'एक', 'दोन', 'तीन', 'चार', 'पाच', 'सहा', 'सात', 'आठ', 'नऊ'],
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'],
  ta: ['பூஜ்ஜியம்', 'ஒன்று', 'இரண்டு', 'மூன்று', 'நான்கு', 'ஐந்து', 'ஆறு', 'ஏழு', 'எட்டு', 'ஒன்பது'],
  te: ['సున్నా', 'ఒకటి', 'రెండు', 'మూడు', 'నాలుగు', 'ఐదు', 'ఆరు', 'ఏడు', 'ఎనిమిది', 'తొమ్మిది'],
  bn: ['শূন্য', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়'],
  kn: ['ಸೊನ್ನೆ', 'ಒಂದು', 'ಎರಡು', 'ಮೂರು', 'ನಾಲ್ಕು', 'ಐದು', 'ಆರು', 'ಏಳು', 'ಎಂಟು', 'ಒಂಬತ್ತು'],
  ml: ['പൂജ്യം', 'ഒന്ന്', 'രണ്ട്', 'മൂന്ന്', 'നാല്', 'അഞ്ച്', 'ആറ്', 'ഏഴ്', 'എട്ട്', 'ഒമ്പത്'],
  gu: ['શૂન્ય', 'એક', 'બે', 'ત્રણ', 'ચાર', 'પાંચ', 'છ', 'સાત', 'આઠ', 'નવ'],
  pa: ['ਜ਼ੀਰੋ', 'ਇੱਕ', 'ਦੋ', 'ਤਿੰਨ', 'ਚਾਰ', 'ਪੰਜ', 'ਛੇ', 'ਸੱਤ', 'ਅੱਠ', 'ਨੌਂ'],
  or: ['ଶୂନ', 'ଏକ', 'ଦୁଇ', 'ତିନି', 'ଚାରି', 'ପାଞ୍ଚ', 'ଛଅ', 'ସାତ', 'ଆଠ', 'ନଅ'],
};
const sayNumber = (text: string, language: Language) =>
  text.replace(/\b\d{4}\b/g, number => [...number].map(digit => digits[language][Number(digit)]).join(', '));

export function safetyLines(): [string, Line][] {
  const lines: [string, Line][] = Object.entries(prompts).map(([key, value]) => ['safety/' + key, value]);
  for (const item of scenes) {
    lines.push(['safety/' + item.id + '/lesson', { ...item.lesson, spoken: across(l => sayNumber(item.lesson[l], l)) }]);
    const [a, b] = actionsFor(item).map(action => action.label);
    lines.push(['safety/' + item.id + '/choices', across(l => {
      if (l === 'hi') return 'आप क्या करना चाहेंगे? ' + a.hi + ', या ' + b.hi + '?';
      if (l === 'mr') return 'तुम्ही काय कराल? ' + a.mr + ', की ' + b.mr + '?';
      if (l === 'en') return 'What would you do? ' + a.en + ', or ' + b.en + '?';
      return choices[l] + ' ' + a[l] + ' ' + b[l] + '?';
    })]);
    const intro = localized({
      hi: 'अभ्यास में कोई कह रहा है, ', mr: 'सरावात कोणीतरी म्हणतंय, ', en: 'In this practice example, someone says, ',
    });
    const frame = (language: keyof Text) => intro[language] + item.message[language];
    const spoken = (language: keyof Text) => sayNumber(frame(language), language)
      .replace('₹850', t('आठ सौ पचास रुपये', 'आठशे पन्नास रुपये', 'eight hundred and fifty rupees')[language])
      .replace('₹2,000', t('दो हज़ार रुपये', 'दोन हजार रुपये', 'two thousand rupees')[language])
      .replace('₹5', t('पाँच रुपये', 'पाच रुपये', 'five rupees')[language])
      .replace('this eight hundred and fifty rupees request', 'this request for eight hundred and fifty rupees');
    lines.push(['safety/' + item.id + '/message', {
      ...across(frame),
      spoken: across(spoken),
    }]);
  }
  return lines;
}
