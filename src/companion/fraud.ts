const words = [
  // Being cheated, in Hindi, Marathi and English.
  /धोखा|ठग(ी| लिया| गया)|जालसाज|फ्रॉड|फसवणूक|फसवल|\bfraud\b|\bscam(med)?\b/i,
  // Someone took money. "पैसे कट गए" is left out, because learners ask that about practice.
  /(पैसे|रुपये|रुपए|हज़ार|हजार|लाख|रक्कम).*(निकाल लिए|निकाल लिये|चुरा|चोरी|उड़ा लिए|काढून घेतले|काढले|चोरले)/,
  /\b(stole|stolen)\b.*\bmoney\b|\bmoney\b.*\b(stolen|was taken)\b/i,
];

/** A safety net under Prism. Either one is enough to give the 1930 helpline. */
export const mentionsFraud = (heard: string) => words.some((word) => word.test(heard));
