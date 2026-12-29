import { bus } from '@/recipe/bus';
import { practiceReducer, startPractice, type Practice } from '@/session/practice';
import { screenHelp } from './screen-help';

const start = startPractice(bus, 'plain', new Date(2026, 11, 25), 3);
const date = practiceReducer(start, { type: 'arrive', screen: 'date' });
const choose = (value: number) => practiceReducer(date, { type: 'choose', field: 'date', value });
const help = ({ attempt, session }: Practice) => screenHelp(attempt, session, 'en').map(beat => beat.text).join(' ');

it('distinguishes a default, an open calendar, a wrong day and a finished selection', () => {
  expect(help(date)).toContain('Sat');
  expect(help(practiceReducer(date, { type: 'calendar', month: 0 }))).toContain('month');
  expect(help(choose(2))).toContain('Sunday');
  const wrong = choose(2);
  expect(screenHelp(wrong.attempt, wrong.session, 'en')[0].correction?.highlight).toEqual({ field: 'date', value: 1 });
  expect(help(choose(8))).toContain('later week');
  expect(help(choose(1))).toMatch(/search buses/i);
});

it('offers another short next step without changing the booking', () => {
  const { attempt, session } = choose(1);
  for (const language of ['hi', 'mr', 'en'] as const) {
    const first = screenHelp(attempt, session, language);
    const second = screenHelp(attempt, session, language, first[0].clip);
    expect(second).toHaveLength(1);
    expect(second[0].clip).not.toBe(first[0].clip);
    expect(second[0].text).not.toContain('{');
  }
  expect(session.choices.date).toBe(1);
});

it('does not guess the position of a sorted bus or step into payment', () => {
  const arrive = (screen: string) => practiceReducer(choose(1), { type: 'arrive', screen });
  expect(help(arrive('bus'))).toBeTruthy();
  expect(help(arrive('bus'))).not.toMatch(/first|second/i);
  expect(help(arrive('pay'))).toBe('');
});
