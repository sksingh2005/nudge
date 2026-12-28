import { bus } from './bus';
import { train } from './train';
import { sortServices } from './travel-sort';

const trips = bus.steps.find(step => step.kind === 'trip')!.trips;
const trains = train.steps.find(step => step.kind === 'rail')!.trains;

it('keeps sold-out fares last and preserves the original lesson order and selection', () => {
  const moved = [...trips].reverse();
  const sorted = sortServices(moved, 'fare');
  expect(sorted.map(trip => trip.priceInr)).toEqual([390, 480, 450]);
  expect(sorted[0]).toBe(trips[1]);
  expect(sortServices(moved, null)).toEqual([...trips].reverse());
  expect(sortServices(moved, 'departure')).toEqual(trips);
});

it('compares confirmed fares without counting waitlisted seats', () => {
  expect(sortServices(trains, 'fare')[0]).toBe(trains[0]);
  expect(sortServices(trains, 'fare', id => id !== 'savera-sl')[0]).toBe(trains[1]);
});

it('compares elapsed time, including overnight trips', () => {
  const night = { ...trips[0], departs: '23:00', arrives: '07:10' };
  expect(sortServices([night, trips[1]], 'duration')[0]).toBe(trips[1]);
  expect(sortServices(trains, 'duration')[0]).toBe(trains[1]);
});
