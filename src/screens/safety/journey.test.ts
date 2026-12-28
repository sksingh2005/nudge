import { scenes } from '@/companion/safety';
import { following, initialJourney, narration, navigate } from './journey';

const menu = initialJourney(false);
it('offers urgent help without opening a lesson or storing a previous answer', () => {
  expect(initialJourney(true).previous).toBeUndefined();
  expect(narration(initialJourney(true).page)).toBe('companion/realFraud');
  expect(narration(menu.page)).toBe('');
});

it.each(scenes)('$id supports help, correction, retry and the original topic sequence', scene => {
  const group = navigate(menu, { group: scene.group });
  const choice = navigate(group, { start: scene });
  expect(narration(choice.page)).toBe(`safety/${scene.id}/message,safety/${scene.id}/choices`);
  const expanded = navigate(choice, 'expand');
  expect(navigate(navigate(expanded, 'help'), 'back').page).toEqual(expanded.page);
  const hint = navigate(choice, 'hint');
  const risk = navigate(choice, 'pause');
  for (const step of [risk, hint]) {
    expect(narration(step.page)).toBe(`safety/${scene.id}/lesson`);
    expect(navigate(navigate(step, 'help'), 'back').page).toEqual(step.page);
    const retry = navigate(step, 'retry');
    expect(retry.silent).toBe(true);
    expect(retry.page).toEqual(choice.page);
    expect(navigate(retry, 'back').page).toMatchObject({ kind: 'group', selected: scene });
    const corrected = navigate(step, 'safe');
    expect(corrected.page).toEqual(navigate(choice, 'safe').page);
    expect(narration(corrected.page)).toBe(`safety/safe,safety/${scene.id}/lesson`);
    expect(navigate(corrected, 'edit').page).toMatchObject({ stage: 'message', selected: 'safe' });
    const next = scenes.slice(scenes.indexOf(scene) + 1).find(s => s.group === scene.group);
    expect(following(scene)).toBe(next);
    expect(navigate(corrected, 'next').page).toEqual(next ? { kind: 'scene', scene: next, stage: 'message' } : menu.page);
  }
  expect(navigate(risk, 'next')).toBe(risk);
  expect(navigate(risk, 'edit').page).toMatchObject({ selected: 'pause' });
  expect(navigate(risk, 'back').page).toMatchObject({ selected: 'pause' });
  expect(navigate(risk, 'menu')).toEqual(menu);
});
