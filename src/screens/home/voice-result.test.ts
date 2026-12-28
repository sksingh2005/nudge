import { lessonId, tasks } from '@/recipe/lesson';
import { voiceResult } from './voice-result';

it('waits for confirmation even when the first response includes a valid lesson', () => {
  const heard = 'मुझे बिजली का बिल भरना है';
  expect(voiceResult({ heard, id: 'electricity' }, false)).toEqual({ kind: 'confirm', heard });
  expect(voiceResult({ heard: ' ', id: 'bus' }, false).kind).toBe('unclear');
  expect(voiceResult({ id: 'help' }, false).kind).toBe('help');
  expect(voiceResult({ id: 'safety' }, true).kind).toBe('safety');
});

it('offers another way to choose if there is no supported match', () => {
  for (const id of [null, 'unsupported', 'unknown', 'cab-1-2-3', 'constructor']) {
    expect(voiceResult({ id }, true).kind).toBe('missing');
  }
});

it.each(tasks.filter(task => task !== 'unsupported'))('opens a confirmed %s lesson', task => {
  const id = lessonId({ task, fares: [150, 200, 310] });
  expect(voiceResult({ id }, true)).toEqual({ kind: 'lesson', id });
});
