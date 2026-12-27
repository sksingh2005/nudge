import { afterReply, enoughToStop, listenForSpeech, listenOver } from '@/audio/turn';

it('keeps a question beginning at the quiet recording boundary, including its pause', () => {
  const sample = listenForSpeech();
  sample(-64, 23900);
  expect(sample(-14, 24000)).toBe('listen');
  expect(sample(-15, 24100)).toBe('speech');
  expect(sample(-62, 25300)).toBe('speech');
  expect(sample(-15, 25400)).toBe('speech');
  expect(sample(-62, 26700)).toBe('send');
});

it('bounds even a continuous recording', () => {
  const sample = listenForSpeech(true);
  sample(-60, 27000);
  expect(sample(-15, 28000)).toBe('send');
});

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

it('goes on listening to a learner who has cut in, and hears the end', () => {
  const sample = listenForSpeech(true);
  const speech = (t: number) => (t % 600 < 200 ? -45 : -14);
  let t = 2000;
  for (; t <= 4000; t += 100) expect(sample(speech(t), t)).toBe('speech');
  let result = '';
  while (result !== 'send' && t < 9000) result = sample(-60, t += 100);
  expect(t).toBeLessThan(5700);
});

describe('while the companion speaks', () => {
  const echo = (t: number) => -46 + ((t / 100) * 5) % 9;

  it('is not stopped by its own voice, a quiet room or a bump', () => {
    for (const level of [echo, () => -160, (t: number) => (t === 2000 ? -8 : echo(t))]) {
      const sample = listenOver();
      for (let t = 0; t <= 9000; t += 100) expect(sample(level(t), t)).toBeLessThan(enoughToStop);
    }
  });

  it('stops within a second when the learner talks', () => {
    const sample = listenOver();
    for (let t = 0; t < 2000; t += 100) sample(echo(t), t);
    let t = 2000;
    while (sample(t % 400 < 100 ? echo(t) : -18, t) < enoughToStop) t += 100;
    expect(t).toBeLessThan(3000);
  });
});

it('asks once more after unclear input, but stops for a break or real fraud', () => {
  expect(afterReply('notHeard')).toBe('askAgain');
  expect(afterReply('unclear')).toBe('askAgain');
  expect(afterReply('stop')).toBe('mute');
  expect(afterReply('realFraud')).toBe('mute');
  expect(afterReply('newTask')).toBe('answer');
});
