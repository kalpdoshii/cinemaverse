import type { Franchise } from '@/data/schema';
import { mcuTheme } from './theme';

export const mcuFranchise: Franchise = {
  slug: 'mcu',
  name: 'Marvel Cinematic Universe',
  tagline: 'Interlocking heroes, cosmic relics, and branching realities.',
  overview:
    'An expansive interconnected mythology spanning street-level protectors, orbital guardians, mystic sorcerers, and quantum time-travelers bound across the Sacred Timeline.',
  eraLabel: 'Infinity & Multiverse Sagas',
  theme: mcuTheme,
  tmdb: {
    collectionIds: [86311],
  },
  stats: {
    characters: 4,
    events: 5,
  },
  sceneSlugs: ['stark-observatory-rooftop'],
};
