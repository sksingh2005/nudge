import { readFileSync } from 'node:fs';
import { demoLine, demoReducer, startDemo, type DemoAction, type DemoState } from './demo';
import { findMistakes, totalInr } from './session';

const clips = JSON.parse(readFileSync('assets/audio/recordings.json', 'utf8'));
const run = (state: DemoState, ...actions: DemoAction[]) => actions.reduce(demoReducer, state);
const first = startDemo(new Date(2026, 11, 26));

it('starts with Sunday even on Saturday and reaches the recorded correction in one tap', () => {
  expect(first.practice.attempt.variationId).toBe('bus-date');
  expect(first.practice.support).toBe(1);
  expect(first.practice.session.choices.date).toBe(8);
  const correction = run(first, 'search');
  expect(demoLine(correction, 'en')?.text).toContain('Sunday');
  expect(demoLine(correction, 'hi')?.clip).toBe('bus/wrong-date/first.0');
  expect(run(correction, 'search')).toBe(correction);
});

it('uses prepared Hindi speech and English captions through the simulated return', () => {
  let state = first;
  for (const action of ['search', 'preview', 'back', 'saturday', 'return', 'alone'] as const) {
    const line = demoLine(state, 'hi');
    expect(clips[line?.clip + '.hi']).toBeDefined();
    expect(demoLine(state, 'en')?.text).toBeTruthy();
    state = run(state, action);
  }
  expect(state.scene).toBe('alone');
  expect(state.practice.support).toBe(3);
  expect(state.practice.attempt.variationId).toBe('bus-date');
  expect(demoLine(state, 'hi')).toBeNull();
  expect(run(state, 'sunday', 'back', 'saturday').scene).toBe('done');
  expect(run(state, 'saturday', 'restart')).toEqual(first);
});

it('preserves the bus, seat and fare and allows a direct correction', () => {
  const preview = run(first, 'search', 'preview');
  const fixed = run(preview, 'back', 'saturday');
  const { session, attempt } = fixed.practice;
  expect(preview.scene).toBe('consequence');
  expect(fixed.scene).toBe('ticket');
  expect(session.choices).toEqual({ ...preview.practice.session.choices, date: 7 });
  expect(totalInr(session, attempt)).toBe(390);
  expect(findMistakes(session, attempt)).toEqual([]);
  expect(run(first, 'search', 'saturday').practice.session.choices).toEqual(session.choices);
  expect(demoLine(run(fixed, 'return'), 'hi')?.clip).toBe('companion/welcome/returnBus');
});
