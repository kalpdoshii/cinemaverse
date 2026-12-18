import type { FranchiseBundle } from '@/data/schema';
import { arrowverseFranchise } from './franchise';
import { arrowverseCharacters } from './characters';
import { arrowverseEvents } from './events';
import { arrowverseScenes } from './scenes';
import { arrowverseQuestions } from './quiz';

export const arrowverseBundle: FranchiseBundle = {
  franchise: arrowverseFranchise,
  characters: arrowverseCharacters,
  events: arrowverseEvents,
  scenes: arrowverseScenes,
  questions: arrowverseQuestions,
};
