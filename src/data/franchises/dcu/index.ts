import type { FranchiseBundle } from '@/data/schema';
import { dcuFranchise } from './franchise';
import { dcuCharacters } from './characters';
import { dcuEvents } from './events';
import { dcuScenes } from './scenes';
import { dcuQuestions } from './quiz';

export const dcuBundle: FranchiseBundle = {
  franchise: dcuFranchise,
  characters: dcuCharacters,
  events: dcuEvents,
  scenes: dcuScenes,
  questions: dcuQuestions,
};
