/** Only complete requests qualify. "How do I stop a payment?" is a question. */
export function voiceCommand(transcript: string) {
  const words = transcript.normalize().toLowerCase().replace(/[,.!।…]+/gu, ' ').trim().replace(/\s+/g, ' ');
  if (/^(बस|रुकिए|रुको|थांबा|थांब|पुरे|stop|please stop|stop please|(?:माइक |माईक )?बंद (करो|करें|कीजिए|करा))$/u.test(words)) return 'stop';
  if (/^(?:रुको |रुकिए |थांबा |wait )?(?:मैं खुद (?:करती हूँ|करता हूँ|करती हूं|करता हूं|करूँगी|करूँगा)|मुझे खुद करने दो|मी स्वतः (?:करते|करतो|करून पाहते|करून पाहतो)|let me try(?: it)?(?: myself| on my own)?|i['’]ll do it myself)$/u.test(words)) return 'independent';
  if (/^(?:फिर से (?:बोलिए|बोलो|बताइए)|दोबारा बोलिए|पुन्हा सांगा|परत सांगा|(?:please )?(?:repeat|say that again|repeat that)(?: please)?)$/u.test(words)) return 'repeat';
}
