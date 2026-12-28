import type { Trip, RailService } from './types';

type Service = Trip | RailService;
export type Sort = 'departure' | 'fare' | 'duration';

function minutes(time: string) {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}

export function sortServices<T extends Service>(services: T[], sort: Sort | null, available: (id: string) => boolean = () => true) {
  if (!sort) return services;
  function score(service: Service) {
    if (sort === 'departure') return minutes(service.departs);
    if (sort === 'duration') return (minutes(service.arrives) - minutes(service.departs) + 1440) % 1440;
    if ('classes' in service) return Math.min(...service.classes.filter(c => available(c.id)).map(c => c.priceInr));
    return service.available ? service.priceInr : Infinity;
  }
  return [...services].sort((a, b) => score(a) - score(b));
}
