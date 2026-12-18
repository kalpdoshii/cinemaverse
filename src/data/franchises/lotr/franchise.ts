import type { Franchise } from '@/data/schema';
import { lotrTheme } from './theme';

export const lotrFranchise: Franchise = {
  slug: 'lotr',
  name: 'The Lord of the Rings',
  tagline: 'Misty shires, ancient fellowships, and mountain fire.',
  overview:
    'A timeless journey across Middle-earth as humble hobbits, rangers, and elves bear the weight of an age-ending quest.',
  eraLabel: 'Third Age of Middle-earth',
  theme: lotrTheme,
  tmdb: { collectionIds: [119] },
  stats: { characters: 3, events: 3 },
  sceneSlugs: ['misty-shire-hill'],
};
