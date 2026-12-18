import type { FranchiseBundle } from '@/data/schema';
import { starWarsFranchise } from './franchise';
import { starWarsCharacters } from './characters';
import { starWarsEvents } from './events';
import { starWarsScenes } from './scenes';
import { starWarsQuestions } from './quiz';

export const starWarsBundle: FranchiseBundle = {
  franchise: starWarsFranchise,
  characters: starWarsCharacters,
  events: starWarsEvents,
  scenes: starWarsScenes,
  questions: starWarsQuestions,
};
