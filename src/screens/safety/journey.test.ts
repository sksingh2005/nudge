import { scenes } from '@/companion/safety';
import { following, initialJourney, narration, navigate } from './journey';

const menu = initialJourney(false);
it('offers urgent help without opening a lesson or storing a previous answer', () => {
  expect(initialJourney(true).previous).toBeUndefined();
  expect(narration(initialJourney(true).page)).toBe('companion/realFraud');
  expect(narration(menu.page)).toBe('safety/rule');
  expect(narration(navigate(menu, { group: 'pay' }).page)).toBe('');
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
  expect(navigate(risk, 'menu')).toEqual({ ...menu, silent: true });
});

it('preserves the edited answer and transcript through help and clears both on retry', () => {
  const scene = scenes[0];
  const request = navigate(menu, { start: scene });
  const edited = navigate(navigate(request, 'pause'), 'edit');
  const expanded = navigate(edited, 'expand');
  const returned = navigate(navigate(expanded, 'help'), 'back');
  expect(returned.page).toMatchObject({ selected: 'pause', expanded: true, scene });
  expect(returned.silent).toBe(true);
  const retry = navigate(navigate(returned, 'hint'), 'retry');
  expect(retry.page).toEqual(request.page);
  expect(navigate(retry, 'back').page).toEqual(menu.page);
});

it('returns from the next example to the correction and edits only that example', () => {
  const request = navigate(menu, { start: scenes[0] });
  const corrected = navigate(navigate(request, 'pause'), 'safe');
  const returned = navigate(navigate(corrected, 'next'), 'back');
  expect(returned.page).toEqual(corrected.page);
  const edit = navigate(returned, 'edit');
  expect(edit.page).toMatchObject({ scene: scenes[0], selected: 'safe', stage: 'message' });
  expect(navigate(edit, 'back').page).toEqual(menu.page);
});
