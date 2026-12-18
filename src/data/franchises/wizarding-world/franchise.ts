import type { Franchise } from '@/data/schema';
import { wizardingTheme } from './theme';

export const wizardingFranchise: Franchise = {
  slug: 'wizarding-world',
  name: 'Harry Potter / Wizarding World',
  tagline: 'Candlelit halls, ancient wandlore, and hidden magical Britain.',
  overview:
    'A concealed realm of enchanted castles, potion vaults, and prophecy woven beside ordinary London streets.',
  eraLabel: 'The Founders to the Second Wizarding War',
  theme: wizardingTheme,
  tmdb: { collectionIds: [1241] },
  stats: { characters: 3, events: 3 },
  sceneSlugs: ['candlelit-great-hall'],
};
