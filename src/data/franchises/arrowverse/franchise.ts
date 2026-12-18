import type { Franchise } from '@/data/schema';
import { arrowverseTheme } from './theme';

export const arrowverseFranchise: Franchise = {
  slug: 'arrowverse',
  name: 'Arrowverse',
  tagline: 'Parallel Earths united by speed, bows, and Crisis convergence.',
  overview:
    'A serialized television multiverse linking Star City vigilantes, Central City speedsters, National City champions, and time-traveling Legends.',
  eraLabel: 'Earth-1 to Earth-Prime',
  theme: arrowverseTheme,
  tmdb: { tvIds: [1412, 60735] },
  stats: { characters: 3, events: 4 },
  sceneSlugs: ['star-city-bunker'],
};
