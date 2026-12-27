import { voiceCommand } from '@/companion/voice-command';

it.each([
  ['बेटा, एक बार फिर से बोलो ना।', 'repeat'],
  ['एकदा पुन्हा सांगा बाळा.', 'repeat'],
  ['Could you say it again please?', 'repeat'],
  ['बेटा, बस आज के लिए इतना ही।', 'stop'],
  ['रुको बेटा, मैं खुद करती हूँ।', 'independent'],
  ['बेटा, मैं ख़ुद करती हूँ।', 'independent'],
  ['ठीक है बेटा।', 'acknowledge'],
  ['हो, बाळा.', 'acknowledge'],
  ['Okay.', 'acknowledge'],
  ['Achha beta', 'acknowledge'],
  ['ओके, ठीक है।', 'acknowledge'],
  ['बेटा, थोड़ा slow बोलो ना।', 'slow'],
  ['Please ek baar repeat karo', 'repeat'],
  ['एक बार रिपीट कर दीजिए।', 'repeat'],
  ['थैंक यू बेटा।', 'thanks'],
  ['समझ गई।', 'acknowledge'],
  ['शुक्रिया बेटा।', 'thanks'],
  ['धन्यवाद.', 'thanks'],
  ['Thank you!', 'thanks'],
  ['आप कौन हैं?', 'identity'],
  ['तुम्ही कोण आहात?', 'identity'],
  ['Are you an AI?', 'identity'],
])('understands a complete conversational turn: %s', (turn, expected) => {
  expect(voiceCommand(turn)).toBe(expected);
});

it.each([
  'Achha, ab kya karu?', 'पेमेंट रिपीट हो गया क्या?', 'Okay, which one?', 'ठीक है?', 'हाँ, पैसे कट गए क्या?', 'हो, मग पुढे काय?',
  'बस?', 'बस कहाँ रुकेगी?', 'How do I stop a transfer?', 'Thanks, but where is my ticket?',
  'ठीक है, मेरे असली पैसे कट गए', 'I think someone stole my money',
])('keeps the whole question or concern: %s', turn => {
  expect(voiceCommand(turn)).toBeUndefined();
});
