import type { FranchiseBundle } from '@/data/schema';
import { strangerThingsFranchise } from './franchise';
import { strangerThingsCharacters } from './characters';
import { strangerThingsEvents } from './events';
import { strangerThingsScenes } from './scenes';
import { strangerThingsQuestions } from './quiz';

export const strangerThingsBundle: FranchiseBundle = {
  franchise: strangerThingsFranchise,
  characters: strangerThingsCharacters,
  events: strangerThingsEvents,
  scenes: strangerThingsScenes,
  questions: strangerThingsQuestions,
};
