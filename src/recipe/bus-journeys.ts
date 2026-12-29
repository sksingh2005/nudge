import { across } from '@/i18n/localize';
import { busLesson } from './bus-lessons';
import { words } from './pay-home';
import type { Recipe, Text, Variation } from './types';

export const cities = {
  jaipur: words('जयपुर', 'जयपूर', 'Jaipur'),
  ajmer: words('अजमेर', 'अजमेर', 'Ajmer'),
  delhi: words('दिल्ली', 'दिल्ली', 'Delhi'),
  agra: words('आगरा', 'आग्रा', 'Agra'),
  lucknow: words('लखनऊ', 'लखनऊ', 'Lucknow'),
  rampur: words('रामपुर', 'रामपूर', 'Rampur'),
};
export type City = keyof typeof cities;

const tasks = [
  { id: 'task-jaipur', from: 'jaipur', to: 'ajmer', weekday: 2 },
  { id: 'task-delhi', from: 'delhi', to: 'agra', weekday: 4 },
] as const;

export function nextBusTask(recent: { variationId: string }[] = []) {
  const last = recent.findLast(run => tasks.some(task => task.id === run.variationId));
  return last?.variationId === tasks[0].id ? tasks[1].id : tasks[0].id;
}

export function exploreId(from: City, to: City) {
  return 'explore-' + from + '-' + to;
}

const keys = Object.keys(cities) as City[];
const routes = keys.flatMap(from => keys.filter(to => to !== from)
  .map(to => ({ id: exploreId(from, to), from, to })));

// Only a known journey ID crosses the network or survives a payment restart.
// Keep these out of the automatic guided lesson rotation.
export function busJourney(id: string) {
  return tasks.find(task => task.id === id) ?? routes.find(route => route.id === id);
}

export function busVariation(recipe: Recipe, id: string): Variation | undefined {
  const journey = busJourney(id);
  if (!journey) return busLesson(recipe, id);
  const from = cities[journey.from];
  const to = cities[journey.to];
  const task = 'weekday' in journey;
  const route: Text = across(l => from[l] + (l === 'hi' ? ' से ' : l === 'mr' ? ' ते ' : ' → ') + to[l]);
  const short = task ? across(l => route[l] + ', {date}') : route;
  const hint = words('तारीख चुनकर बसें खोजिए।', 'तारीख निवडून बस शोधा.', 'Choose a date and search for buses.');
  const offset = keys.indexOf(journey.from) * keys.length + keys.indexOf(journey.to);
  return {
    id, route: { from, to }, initial: { date: 0 },
    goal: {
      short, line: short, wants: task ? { date: { weekday: journey.weekday } } : {},
      facts: [{ label: recipe.goal.facts[0].label, value: route }, ...(task ? [recipe.goal.facts[1]] : [])],
    },
    rules: task ? recipe.rules : [],
    steps: recipe.steps.map(step => {
      if (step.kind === 'date') return { ...step, hint, guidance: undefined };
      if (step.kind === 'trip') return { ...step, trips: step.trips.map(trip => ({
        ...trip, priceInr: trip.priceInr + (offset % 5 - 2) * 40,
      })) };
      if (step.kind === 'seat') return { ...step, taken: step.taken.map(n => (n + offset - 1) % (4 * step.rows) + 1) };
      return step;
    }),
  };
}
