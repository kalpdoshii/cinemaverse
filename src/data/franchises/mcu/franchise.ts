import type { Franchise } from '@/data/schema';
import manifest from '@/data/franchises/marvel/generated/manifest.json';
import { mcuTheme } from './theme';

export const mcuFranchise: Franchise = {
  slug: 'mcu',
  name: 'Marvel Cinematic Universe',
  tagline: 'Interlocking heroes, cosmic relics, and branching realities.',
  overview:
    'An expansive interconnected mythology spanning street-level protectors, orbital guardians, mystic sorcerers, and quantum time-travelers bound across the Sacred Timeline and Multiverse Saga.',
  eraLabel: 'Infinity & Multiverse Sagas',
  theme: mcuTheme,
  tmdb: {
    collectionIds: [86311],
  },
  stats: {
    characters: manifest.counts.characters,
    events: manifest.counts.events,
    titles: manifest.counts.titles,
    branches: manifest.counts.branches,
  },
  sceneSlugs: ['stark-observatory-rooftop'],
};

