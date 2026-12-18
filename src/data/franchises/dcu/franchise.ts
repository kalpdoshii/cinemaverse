import type { Franchise } from '@/data/schema';
import { dcuTheme } from './theme';

export const dcuFranchise: Franchise = {
  slug: 'dcu',
  name: 'DC Universe',
  tagline: 'Mythic icons, shadowed cities, and solar-forged hope.',
  overview:
    'A modern pantheon bridging Gotham alleys, Metropolis spires, oceanic kingdoms, and ancient Amazonian citadels across parallel Earths.',
  eraLabel: 'Gods & Vigilantes',
  theme: dcuTheme,
  tmdb: {
    collectionIds: [209131],
  },
  stats: {
    characters: 3,
    events: 4,
  },
  sceneSlugs: ['watchtower-nexus'],
};
