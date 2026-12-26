import { withoutEcho } from '@/companion/echo';

const line = 'यह PIN आपके पैसों की चाबी है। इसे डालते ही पैसे चले जाते हैं।';

it('keeps only what the learner said over the companion', () => {
  expect(withoutEcho('यह PIN आपके पैसों की चाबी है, रुको, यह QR क्या है?', line)).toBe('रुको, यह QR क्या है?');
  expect(withoutEcho('इसे डालते ही पैसे चले जाते हैं।', line)).toBe('');
});

it('leaves a question alone, even with a word or two from the line', () => {
  for (const heard of ['यह PIN क्या होता है?', 'पैसे चले गए तो?', 'What is a QR?', '']) {
    expect(withoutEcho(heard, line)).toBe(heard);
  }
  expect(withoutEcho('क्या करना है?', '')).toBe('क्या करना है?');
});
