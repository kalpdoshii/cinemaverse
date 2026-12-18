import type { Franchise } from '@/data/schema';
import { starWarsTheme } from './theme';

export const starWarsFranchise: Franchise = {
  slug: 'star-wars',
  name: 'Star Wars',
  tagline: 'Twin suns, hyperspace lanes, and balance in the Force.',
  overview:
    'A sprawling galactic mythos of Jedi knights, rebel fleets, ancient temples, and generational redemption.',
  eraLabel: 'Republic, Rebellion & New Era',
  theme: starWarsTheme,
  tmdb: { collectionIds: [10] },
  stats: { characters: 3, events: 4 },
  sceneSlugs: ['twin-sun-outpost'],
};
