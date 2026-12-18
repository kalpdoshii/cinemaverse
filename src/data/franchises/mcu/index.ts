import type { FranchiseBundle } from '@/data/schema';
import { getMarvelDataset } from '@/lib/data/marvel';
import { mcuFranchise } from './franchise';
import { mcuScenes } from './scenes';
import { mcuQuestions } from './quiz';

const marvelData = getMarvelDataset();

export const mcuBundle: FranchiseBundle = {
  franchise: mcuFranchise,
  characters: marvelData.characters,
  events: marvelData.events,
  scenes: mcuScenes,
  questions: mcuQuestions,
};

