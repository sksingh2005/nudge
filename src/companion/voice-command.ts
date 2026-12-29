/** Only complete requests qualify. "How do I stop a payment?" is a question. */
function normalizeRequest(transcript: string) {
  const words = transcript.normalize().toLowerCase().replace(/[,.!।…،]+/gu, ' ').trim().replace(/\s+/g, ' ');
  const request = words.replace(/\s*\?+$/, '').replace(/^(?:(?:बेटा|बेटी|बाळा|beta|beti|कृपया|प्लीज़|प्लीज|please|(?:can|could|would) you(?: please)?) )+/, '')
    .replace(/(?: (?:बेटा|बेटी|बाळा|beta|beti|प्लीज़|प्लीज|please|ना|na))+$/, '');
  return { words, request };
}

/** Leave specific questions and mixed requests to the conversation. */
export function asksForHelp(transcript: string) {
  const { request } = normalizeRequest(transcript);
  const next = request.replace(/^(?:मुझे समझ नहीं आ रह[ाी]|mujhe samajh nahi aa rah[ai]|मला समजत नाही|i(?:['’]m| am) stuck)(?: |$)/u, '');
  if (/^(ଏବେ କଣ କରିବି|ସାହାଯ୍ୟ କରନ୍ତୁ|இப்ப என்ன செய்யணும்|உதவி செய்யுங்க|ఇప్పుడు ఏం చేయాలి|సహాయం చేయండి|এখন কী করব|সাহায্য করুন|ಈಗ ಏನು ಮಾಡಬೇಕು|ಸಹಾಯ ಮಾಡಿ|ഇനി എന്ത് ചെയ്യണം|സഹായിക്കൂ|હવે શું કરું|મદદ કરો|ਹੁਣ ਕੀ ਕਰਾਂ|ਮਦਦ ਕਰੋ)$/u.test(next)) return true;
  return (!next && !!request) ||
    /^(?:(?:अब |आगे )?क्या कर(?:ूं|ूँ|ें)|मदद (?:करो|कीजिए))$/u.test(next) ||
    /^(?:(?:ab |aage )?kya kar(?:u|un|oon)|madad karo)$/.test(next) ||
    /^(?:(?:आता |पुढे )?काय करू|मदत करा)$/u.test(next) ||
    /^(?:what (?:do|should) i do(?: next| now)?|what next|help(?: me)?)$/.test(next);
}

export function voiceCommand(transcript: string) {
  const { words, request } = normalizeRequest(transcript);
  if (/^(ବନ୍ଦ କରନ୍ତୁ|ରୁହନ୍ତୁ|நிறுத்துங்க|நிறுத்துங்கள்|ఆపండి|থামুন|বন্ধ করুন|ನಿಲ್ಲಿಸಿ|നിർത്തൂ|നിർത്തുക|બંધ કરો|રોકો|ਰੁਕੋ|ਬੰਦ ਕਰੋ)$/u.test(request)) return 'stop';
  if (/^(ଆଉ ଥରେ କୁହନ୍ତୁ|ପୁଣି କୁହନ୍ତୁ|மறுபடியும் சொல்லுங்க|இன்னொரு முறை சொல்லுங்கள்|మళ్లీ చెప్పండి|మళ్ళీ చెప్పండి|আবার বলুন|আর একবার বলুন|ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ|ಇನ್ನೊಮ್ಮೆ ಹೇಳಿ|വീണ്ടും പറയൂ|ഒന്നുകൂടി പറയൂ|ફરી કહો|ફરીથી કહો|ਦੁਬਾਰਾ ਦੱਸੋ|ਫੇਰ ਦੱਸੋ)$/u.test(request)) return 'repeat';
  if (/^(ଧୀରେ କୁହନ୍ତୁ|மெதுவா பேசுங்க|மெதுவாக பேசுங்கள்|నెమ్మదిగా చెప్పండి|আস্তে বলুন|ধীরে বলুন|ನಿಧಾನವಾಗಿ ಹೇಳಿ|പതുക്കെ പറയൂ|ધીમે બોલો|ਹੌਲੀ ਬੋਲੋ)$/u.test(request)) return 'slow';
  if (/^(ଆଗ ଭଳି କୁହନ୍ତୁ|வழக்கம் போல பேசுங்க|మామూలుగా చెప్పండి|স্বাভাবিক গতিতে বলুন|ಮೊದಲಿನಂತೆ ಹೇಳಿ|പഴയ പോലെ പറയൂ|પહેલાની જેમ બોલો|ਪਹਿਲਾਂ ਵਾਂਗ ਬੋਲੋ)$/u.test(request)) return 'normal';
  if (/^(ମୁଁ ନିଜେ କରିବି|நானே செய்கிறேன்|நானே பண்றேன்|నేనే చేస్తాను|আমি নিজে করব|ನಾನೇ ಮಾಡುತ್ತೇನೆ|ഞാൻ തന്നെ ചെയ്യാം|હું જાતે કરીશ|ਮੈਂ ਆਪ ਕਰਾਂਗਾ|ਮੈਂ ਆਪ ਕਰਾਂਗੀ)$/u.test(request)) return 'independent';
  if (!words.includes('?') && /^(ଧନ୍ୟବାଦ|நன்றி|ధన్యవాదాలు|ধন্যবাদ|ಧನ್ಯವಾದಗಳು|നന്ദി|આભાર|ਧੰਨਵਾਦ)$/u.test(request)) return 'thanks';
  if (!words.includes('?') && /^(ଠିକ୍ ଅଛି|ବୁଝିଲି|சரி|புரிஞ்சது|సరే|అర్థమైంది|ঠিক আছে|বুঝেছি|ಸರಿ|ಅರ್ಥ ಆಯಿತು|ശരി|മനസ്സിലായി|ઠીક છે|સમજાયું|ਠੀਕ ਹੈ|ਸਮਝ ਆ ਗਈ)$/u.test(request)) return 'acknowledge';
  if (/^(?:(?:थोड़ा |ज़रा )?(?:स्लो|slow) (?:बोलो|बोलिए)|(?:thoda )?(?:dheere|dhire|slow) (?:bolo|boliye))$/.test(request)) return 'slow';
  if (/^(?:(?:एक बार )?(?:रिपीट|repeat) (?:करो|करिए|कर दीजिए)|(?:ek baar )?(?:phir se bolo|repeat karo))$/.test(request)) return 'repeat';
  if (
    /^(?:(?:speak|talk|say that|repeat that|go)(?: a little| a bit)? (?:slower|slowly|more slowly)|slow down(?: a little| a bit)?|slower)$/.test(request) ||
    /^(?:थोड़ा |जरा |ज़रा )?(?:धीरे|धीरे धीरे|आहिस्ता)(?: से)? (?:बोलो|बोलिए|बोलिये|बताओ|बताइए|समझाओ|समझाइए)$/u.test(request) ||
    /^(?:थोडं |थोडे |जरा )?(?:हळू|हळूहळू|सावकाश) (?:बोला|सांगा|समजावून सांगा)$/u.test(request)
  ) return 'slow';
  // Saaras sometimes hears “पहले की तरह बोलिए” as “पहले की तरफ बोलिए”.
  if (
    /^(?:(?:go back to |return to |speak at |talk at )?(?:normal|regular) speed|(?:speak|talk) normally(?: again)?)$/.test(request) ||
    /^(?:पहले की तर[हफ]|सामान्य गति से|नॉर्मल स्पीड में) (?:बोलिए|बोलिये|बोलो)$/u.test(request) ||
    /^(?:पूर्वीसारखं|नेहमीसारखं|नेहमीप्रमाणे) बोला$/u.test(request)
  ) return 'normal';
  // Match a whole turn so “okay, what next?” still gets an answer.
  if (/^(?:who are you|are you (?:a |an )?(?:human|real person|ai|robot)|(?:आप|तुम) कौन (?:हो|हैं)|तुम्ही कोण आहात|तू कोण आहेस)$/u.test(request)) return 'identity';
  if (!words.includes('?')) {
    if (/^(?:हाँ|हां|अच्छा|ठीक है|समझ (?:गई|गया|आ गया)|अच्छा ठीक है|हाँ ठीक है|हो|बरं|ठीक आहे|समजलं|ओके|ओके ठीक है|haan|achha|achcha|accha|theek hai|thik hai|okay|ok|got it|i see|i understand|mm+h+m*|हम्म)$/u.test(request)) return 'acknowledge';
    if (/^(?:thank you(?: so much)?|thanks(?: a lot)?|थैंक यू|थैंक्स|shukriya|शुक्रिया|धन्यवाद|बहुत धन्यवाद|आभारी आहे)$/u.test(request)) return 'thanks';
  }
  if (request === 'बस' && words.includes('?')) return;
  if (/^(बस|बस आज के लिए इतना(?: ही)?|आज बस इतना ही|आज पुरे|that['’]s enough for today|रुकिए|रुको|थांबा|थांब|पुरे|stop|please stop|stop please|(?:माइक |माईक )?बंद (करो|करें|कीजिए|करा))$/u.test(request)) return 'stop';
  if (/^(?:(?:रुको|रुकिए|थांबा|wait) (?:बेटा |बेटी |बाळा )?)?(?:मैं (?:खुद|ख़ुद) (?:करती हूँ|करता हूँ|करती हूं|करता हूं|करूँगी|करूँगा)|मुझे खुद करने दो|मी स्वतः (?:करते|करतो|करून पाहते|करून पाहतो)|let me try(?: it)?(?: myself| on my own)?|i['’]ll do it myself)$/u.test(request)) return 'independent';
  if (/^(?:(?:एक बार )?(?:फिर से |दोबारा |फिर )(?:बोलिए|बोलो|बताइए|बताओ|कहिए)|एक बार और (?:बोलो|बोलिए|बताओ|बताइए)|(?:एकदा )?(?:पुन्हा|परत) (?:सांगा|बोला)|(?:please )?(?:repeat|say (?:that|it) again|repeat that)(?: please)?)$/u.test(request)) return 'repeat';
}
