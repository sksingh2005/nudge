const words = [
  // A question about a scam is distinct from reporting an actual loss.
  /ଠକେଇ|ଠକି|மோசடி|ஏமாற்ற|మోస|প্রতারণা|কেলেঙ্কারি|ವಂಚನೆ|ಮೋಸ|തട്ടിപ്പ്|വഞ്ചന|છેતરપિંડી|ઠગાઈ|ਘਪਲੇ|ਘਪਲਾ|ਧੋਖਾ|ठगी|धोखा|ठग(ी| लिया| गया)|जालसाज|फ्रॉड|फसवणूक|फसवल|\bfraud\b|\bscam(med)?\b/i,
  /பணத்தைத் திருடி|பணத்தை எடுத்துவிட்ட|డబ్బు దొంగిలించ|টাকা চুরি|ಹಣ ಕದ್ದ|പണം മോഷ്ടി|પૈસા ચોર|ਪੈਸੇ ਚੋਰੀ/,
  // Someone took money. "पैसे कट गए" is left out, because learners ask that about practice.
  /(पैसे|रुपये|रुपए|हज़ार|हजार|लाख|रक्कम).*(निकाल लिए|निकाल लिये|चुरा|चोरी|उड़ा लिए|काढून घेतले|काढले|चोरले)/,
  /\b(stole|stolen)\b.*\bmoney\b|\bmoney\b.*\b(stolen|was taken)\b/i,
];

/** A safety net under Prism. Either one is enough to give the 1930 helpline. */
export function mentionsFraud(heard: string, scamLesson = false) {
  // In the scam lesson "is this fraud?" is the right thing to ask, so only something that has happened counts.
  const [named, ...taken] = words;
  if (taken.some((word) => word.test(heard))) return true;
  return named.test(heard) && (!scamLesson || happened.test(heard));
}

const happened = /ହୋଇଛି|ହେଲା|ଠକିଦେଲେ|ஏமாந்தேன்|நடந்தது|மோசடி நடந்த|మోసపోయా|జరిగింది|আমার সঙ্গে|হয়েছে|হয়েছে|ಆಯಿತು|ಆಗಿದೆ|പറ്റി|സംഭവിച്ചു|થઈ છે|થયો|ਹੋਇਆ|ਹੋ ਗਈ|हुआ|हुई|हो गय|झाल|ठग लिया|फसवल|मेरे साथ|माझी|माझ्या|\b(scammed|happened|was|lost)\b/i;

/** A real loss takes precedence over choosing a practice lesson. */
export function safetyRequest(text: string) {
  if (/\b(?:shared|told|gave|sent)\b.*\b(?:otp|pin|password|code)\b|(?:ओटीपी|पिन|पासवर्ड).*(?:बता दिया|दे दिया|सांगितला|दिला)|मेरे साथ स्कैम|मला फसवल|माझ्यासोबत फसवणूक झाली/iu.test(text)) return 'help';
  if (mentionsFraud(text, true) || /lost (?:my )?money|money (?:is )?gone|पैसे कट गए|पैसे गेले|पैसे गमावले|ठगी हो गई|फ्रॉड हो गया/iu.test(text)) return 'help';
  if (mentionsFraud(text) || /spot a scam|scams|frauds|phishing|digital arrest|डिजिटल अरेस्ट|ठगी|फसवणूक|स्कैम|स्कॅम/iu.test(text)) return 'safety';
  return null;
}
