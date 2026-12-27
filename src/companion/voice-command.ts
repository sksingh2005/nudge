/** Only complete requests qualify. "How do I stop a payment?" is a question. */
export function voiceCommand(transcript: string) {
  const words = transcript.normalize().toLowerCase().replace(/[,.!।…]+/gu, ' ').trim().replace(/\s+/g, ' ');
  const request = words.replace(/\s*\?+$/, '').replace(/^(?:बेटा|बाळा|कृपया|please|(?:can|could|would) you(?: please)?) /, '')
    .replace(/ (?:बेटा|बाळा|please|ना)$/, '');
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
  if (/^(बस|रुकिए|रुको|थांबा|थांब|पुरे|stop|please stop|stop please|(?:माइक |माईक )?बंद (करो|करें|कीजिए|करा))$/u.test(words)) return 'stop';
  if (/^(?:रुको |रुकिए |थांबा |wait )?(?:मैं खुद (?:करती हूँ|करता हूँ|करती हूं|करता हूं|करूँगी|करूँगा)|मुझे खुद करने दो|मी स्वतः (?:करते|करतो|करून पाहते|करून पाहतो)|let me try(?: it)?(?: myself| on my own)?|i['’]ll do it myself)$/u.test(words)) return 'independent';
  if (/^(?:फिर से (?:बोलिए|बोलो|बताइए)|दोबारा बोलिए|पुन्हा सांगा|परत सांगा|(?:please )?(?:repeat|say that again|repeat that)(?: please)?)$/u.test(words)) return 'repeat';
}
