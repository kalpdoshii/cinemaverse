import type { Franchise } from '@/data/schema';
import { sherlockTheme } from './theme';

export const sherlockFranchise: Franchise = {
  slug: 'sherlock-holmes',
  name: 'Sherlock Holmes',
  tagline: 'Fog-bound London, forensic deduction, and the Mind Palace.',
  overview:
    'Razor-sharp observation, violin cadences, and impossible ciphers solved inside the candlelit rooms of 221B Baker Street.',
  eraLabel: 'Victorian & Modern London',
  theme: sherlockTheme,
  tmdb: { tvIds: [19885] },
  stats: { characters: 3, events: 3 },
  sceneSlugs: ['baker-street-study'],
};
