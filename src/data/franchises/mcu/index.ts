import type { FranchiseBundle } from '@/data/schema';
import { mcuFranchise } from './franchise';
import { mcuCharacters } from './characters';
import { mcuEvents } from './events';
import { mcuScenes } from './scenes';
import { mcuQuestions } from './quiz';

export const mcuBundle: FranchiseBundle = {
  franchise: mcuFranchise,
  characters: mcuCharacters,
  events: mcuEvents,
  scenes: mcuScenes,
  questions: mcuQuestions,
};
