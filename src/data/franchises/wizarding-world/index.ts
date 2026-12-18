import type { FranchiseBundle } from '@/data/schema';
import { wizardingFranchise } from './franchise';
import { wizardingCharacters } from './characters';
import { wizardingEvents } from './events';
import { wizardingScenes } from './scenes';
import { wizardingQuestions } from './quiz';

export const wizardingBundle: FranchiseBundle = {
  franchise: wizardingFranchise,
  characters: wizardingCharacters,
  events: wizardingEvents,
  scenes: wizardingScenes,
  questions: wizardingQuestions,
};
