import type { Franchise } from '@/data/schema';
import { strangerThingsTheme } from './theme';

export const strangerThingsFranchise: Franchise = {
  slug: 'stranger-things',
  name: 'Stranger Things',
  tagline: '1980s synth dread, basement campaigns, and the Upside Down.',
  overview:
    'A quiet Indiana town fractured by subterranean lab rifts, telekinetic runaways, and an inverted spore-filled mirror world.',
  eraLabel: 'Hawkins 1983–1986',
  theme: strangerThingsTheme,
  tmdb: { tvIds: [66732] },
  stats: { characters: 3, events: 3 },
  sceneSlugs: ['hawkins-synth-basement'],
};
