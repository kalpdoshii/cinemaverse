import type { FranchiseBundle } from '@/data/schema';
import { gotFranchise } from './franchise';
import { gotCharacters } from './characters';
import { gotEvents } from './events';
import { gotScenes } from './scenes';
import { gotQuestions } from './quiz';

export const gotBundle: FranchiseBundle = {
  franchise: gotFranchise,
  characters: gotCharacters,
  events: gotEvents,
  scenes: gotScenes,
  questions: gotQuestions,
};
