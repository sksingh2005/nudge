import { afterReply, listenForSpeech } from '@/audio/turn';

it.each([-70, -32])('hears speech over a room at %i dB and waits through a pause', (noise) => {
  const sample = listenForSpeech();
  for (let t = 100; t <= 800; t += 100) expect(sample(noise, t)).toBe('listen');
  sample(-19, 900);
  expect(sample(-21, 1000)).toBe('speech');
  expect(sample(noise, 2000)).toBe('speech');
  sample(-18, 2100);
  expect(sample(noise, 3400)).toBe('send');
});

it('discards constant noise, a single bump and missing samples locally', () => {
  const sample = listenForSpeech();
  sample(-36, 300);
  sample(-12, 500);
  sample(-36, 600);
  expect(sample(undefined, 24000)).toBe('discard');
});

it('hears the end of speech in a room whose noise jumps about', () => {
  const sample = listenForSpeech();
  // Android reports the loudest moment of each sample, so even a quiet room moves a lot.
  const room = (t: number) => -45 + ((t / 100) * 7) % 13;
  for (let t = 100; t <= 3000; t += 100) expect(sample(room(t), t)).toBe('listen');
  for (let t = 3100; t <= 4000; t += 100) sample(-10, t);
  let result = '';
  let t = 4000;
  while (result !== 'send' && t < 10_000) result = sample(room(t += 100), t);
  expect(t).toBeLessThan(5500);
});

it('hears a learner who is already speaking when the microphone opens', () => {
  const sample = listenForSpeech();
  const speech = (t: number) => (t % 600 < 200 ? -45 : -14);
  let result = '';
  for (let t = 100; t <= 2500; t += 100) result = sample(speech(t), t);
  expect(result).toBe('speech');
});

it('listens through unclear input but stops for a break or real fraud', () => {
  expect(afterReply('notHeard')).toBe('listen');
  expect(afterReply('unclear')).toBe('listen');
  expect(afterReply('stop')).toBe('mute');
  expect(afterReply('realFraud')).toBe('mute');
  expect(afterReply('newTask')).toBe('answer');
});
