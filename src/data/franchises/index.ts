import { FranchiseBundleSchema, type FranchiseBundle, type Character, type TimelineEvent, type Scene, type Question } from '@/data/schema';
import { mcuBundle } from './mcu';
import { dcuBundle } from './dcu';
import { arrowverseBundle } from './arrowverse';
import { wizardingBundle } from './wizarding-world';
import { strangerThingsBundle } from './stranger-things';
import { starWarsBundle } from './star-wars';
import { gotBundle } from './game-of-thrones';
import { lotrBundle } from './lotr';
import { sherlockBundle } from './sherlock-holmes';

/**
 * Central franchise registry.
 * Adding a new franchise requires ONLY creating src/data/franchises/<slug>/
 * and appending its bundle to REGISTERED_BUNDLES below.
 */
const REGISTERED_BUNDLES: FranchiseBundle[] = [
  mcuBundle,
  dcuBundle,
  arrowverseBundle,
  wizardingBundle,
  strangerThingsBundle,
  starWarsBundle,
  gotBundle,
  lotrBundle,
  sherlockBundle,
];

export const FRANCHISE_BUNDLES: FranchiseBundle[] = REGISTERED_BUNDLES.map((b) =>
  FranchiseBundleSchema.parse(b)
);

export function getAllFranchises() {
  return FRANCHISE_BUNDLES.map((b) => b.franchise);
}

export function getFranchiseBundle(slug: string): FranchiseBundle | undefined {
  return FRANCHISE_BUNDLES.find((b) => b.franchise.slug === slug);
}

export function getAllCharacters(): Character[] {
  return FRANCHISE_BUNDLES.flatMap((b) => b.characters);
}

export function getCharacterBySlug(slug: string): Character | undefined {
  return getAllCharacters().find((c) => c.slug === slug);
}

export function getAllEvents(): TimelineEvent[] {
  return FRANCHISE_BUNDLES.flatMap((b) => b.events).sort((a, b) => a.sortKey - b.sortKey);
}

export function getAllScenes(): Scene[] {
  return FRANCHISE_BUNDLES.flatMap((b) => b.scenes);
}

export function getSceneBySlug(slug: string): Scene | undefined {
  return getAllScenes().find((s) => s.slug === slug);
}

export function getAllQuestions(): Question[] {
  return FRANCHISE_BUNDLES.flatMap((b) => b.questions);
}
