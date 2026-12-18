import type { FranchiseBundle } from '@/data/schema';
import { sherlockFranchise } from './franchise';
import { sherlockCharacters } from './characters';
import { sherlockEvents } from './events';
import { sherlockScenes } from './scenes';
import { sherlockQuestions } from './quiz';

export const sherlockBundle: FranchiseBundle = {
  franchise: sherlockFranchise,
  characters: sherlockCharacters,
  events: sherlockEvents,
  scenes: sherlockScenes,
  questions: sherlockQuestions,
};
