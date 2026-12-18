import type { Franchise } from '@/data/schema';
import { gotTheme } from './theme';

export const gotFranchise: Franchise = {
  slug: 'game-of-thrones',
  name: 'Game of Thrones',
  tagline: 'Frozen bastions, dragonfire, and dynastic intrigue.',
  overview:
    'Rival houses clash across Westeros and Essos while an ancient winter marches south toward the Wall.',
  eraLabel: 'War of the Five Kings & Long Night',
  theme: gotTheme,
  tmdb: { tvIds: [1399] },
  stats: { characters: 3, events: 3 },
  sceneSlugs: ['frozen-wall-citadel'],
};
