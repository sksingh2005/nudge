import { brief } from '@/companion/brief';
import { captionBeats } from '@/companion/caption-text';
import { bus } from '@/recipe/bus';
import { payee } from '@/recipe/describe';
import { train } from '@/recipe/train';
import { upi } from '@/recipe/upi';
import { practiceReducer, startPractice } from '@/session/practice';
import { totalInr } from '@/session/session';

describe.each([
  { recipe: bus, field: 'bus', value: 'neela', fare: 390 },
  { recipe: train, field: 'service', value: 'nahar-sl', fare: 335 },
])('$recipe.id checkout', ({ recipe, field, value, fare }) => {
  const start = startPractice(recipe, recipe.variations[0].id, new Date(2026, 11, 25));
  const booking = practiceReducer(start, { type: 'choose', field, value });
  const arrive = (screen: string) => practiceReducer(booking, { type: 'arrive', screen });

  it('opens the same practice keypad before the ticket', () => {
    expect(recipe.steps.slice(-5).map(step => step.kind)).toEqual(['review', 'pay', 'confirm', 'pin', 'ticket']);
    expect(recipe.steps.at(-2)).toBe(upi.steps.find(step => step.kind === 'pin'));
    const pin = arrive('pin');
    const retry = practiceReducer(pin, { type: 'say', about: 'wrongPin' });
    expect(retry.caption?.clip).toBe('upi/pin/says/wrongPin');
    expect(retry.session).toEqual(pin.session);
    const invalid = practiceReducer(pin, { type: 'choose', field: 'pin', value: 'invalid' });
    expect(invalid.session).toBe(pin.session);
  });

  it.each(['hi', 'mr', 'en'] as const)('keeps the merchant and fare in sync in %s', language => {
    for (const screen of ['pay', 'confirm', 'pin']) {
      const { attempt, session, caption } = arrive(screen);
      expect(totalInr(session, attempt)).toBe(fare);
      expect(payee(attempt, session.choices, language)).toBe(recipe.appName[language]);
      if (screen === 'pin') continue;
      expect(brief(attempt, session, language)).toContain(recipe.appName[language]);
      expect(captionBeats(caption!, attempt, language).map(beat => beat.point)).toEqual(['details', 'done']);
    }
  });
});
