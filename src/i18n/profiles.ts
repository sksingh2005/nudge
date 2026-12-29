import type { Additional } from './localize';

export const profiles = {
  ta: { name: 'Tamil', speaker: 'nila_ta_customer', script: /\p{Script=Tamil}/u, polite: 'நீங்க', tone: 'ஆமா, இன்னும் மாத்தலாம். நாம சேர்ந்து ஒரு தடவை பார்க்கலாமா?' },
  te: { name: 'Telugu', speaker: 'sravani_te_companion', script: /\p{Script=Telugu}/u, polite: 'మీరు', tone: 'ఆ, ఇంకా మార్చుకోవచ్చు. ఇద్దరం కలిసి ఒకసారి చూద్దామా?' },
  bn: { name: 'Bengali', speaker: 'roopa_bn_conversational', script: /\p{Script=Bengali}/u, polite: 'আপনি', tone: 'হ্যাঁ, এখনও বদলানো যাবে। চলুন, একসঙ্গে একবার দেখি।' },
  kn: { name: 'Kannada', speaker: 'chaitra_kn_conversation', script: /\p{Script=Kannada}/u, polite: 'ನೀವು', tone: 'ಹೌದು, ಇನ್ನೂ ಬದಲಿಸಬಹುದು. ಇಬ್ಬರೂ ಸೇರಿ ಒಮ್ಮೆ ನೋಡೋಣವೇ?' },
  ml: { name: 'Malayalam', speaker: 'nimisha_ml_companion', script: /\p{Script=Malayalam}/u, polite: 'നിങ്ങൾ', tone: 'അതെ, ഇനിയും മാറ്റാം. നമുക്കൊന്ന് ഒരുമിച്ച് നോക്കിയാലോ?' },
  gu: { name: 'Gujarati', speaker: 'pooja_gu_conversational', script: /\p{Script=Gujarati}/u, polite: 'તમે', tone: 'હા, હજી બદલી શકાય છે. ચાલો, આપણે સાથે એક વાર જોઈ લઈએ.' },
  pa: { name: 'Punjabi (Gurmukhi)', speaker: 'anand_pa_conversation', script: /\p{Script=Gurmukhi}/u, polite: 'ਤੁਸੀਂ', tone: 'ਹਾਂ ਜੀ, ਅਜੇ ਵੀ ਬਦਲ ਸਕਦੇ ਹਾਂ। ਆਓ, ਆਪਾਂ ਇਕੱਠੇ ਵੇਖ ਲਈਏ।' },
  or: { name: 'Odia', speaker: 'rashmita_or_companion', script: /\p{Script=Oriya}/u, polite: 'ଆପଣ', tone: 'ହଁ, ଏବେ ବି ବଦଳାଇ ପାରିବା। ଆସନ୍ତୁ, ଏକାଠି ଦେଖିବା।' },
} satisfies Record<Additional, { name: string; speaker: string; script: RegExp; polite: string; tone: string }>;
