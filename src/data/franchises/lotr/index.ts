import type { FranchiseBundle } from '@/data/schema';
import { lotrFranchise } from './franchise';
import { lotrCharacters } from './characters';
import { lotrEvents } from './events';
import { lotrScenes } from './scenes';
import { lotrQuestions } from './quiz';

export const lotrBundle: FranchiseBundle = {
  franchise: lotrFranchise,
  characters: lotrCharacters,
  events: lotrEvents,
  scenes: lotrScenes,
  questions: lotrQuestions,
};
