import type {
  Actor,
  Artifact,
  Branch,
  Character,
  ExtendedMarvelSnapshot,
  Place,
  TimelineEvent,
  Title,
} from '@/data/schema';
import manifest from '@/data/franchises/marvel/generated/manifest.json';
import titlesRaw from '@/data/franchises/marvel/generated/titles.json';
import actorsRaw from '@/data/franchises/marvel/generated/actors.json';
import chars0Raw from '@/data/franchises/marvel/generated/characters-0.json';
import chars1Raw from '@/data/franchises/marvel/generated/characters-1.json';
import eventsRaw from '@/data/franchises/marvel/generated/events.json';
import loreRaw from '@/data/franchises/marvel/generated/lore.json';

let cachedDataset: ExtendedMarvelSnapshot | null = null;

export function getMarvelDataset(): ExtendedMarvelSnapshot {
  if (cachedDataset) return cachedDataset;

  const lore = loreRaw as {
    branches: Branch[];
    artifacts: Artifact[];
    places: Place[];
  };

  cachedDataset = {
    snapshotDate: manifest.snapshotDate,
    titles: titlesRaw as Title[],
    actors: actorsRaw as Actor[],
    characters: [...(chars0Raw as Character[]), ...(chars1Raw as Character[])],
    events: eventsRaw as TimelineEvent[],
    branches: lore.branches,
    artifacts: lore.artifacts,
    places: lore.places,
  };

  return cachedDataset;
}

export function getMarvelTitleById(id: string): Title | undefined {
  return getMarvelDataset().titles.find((t) => t.id === id);
}

export function getMarvelActorById(id: string): Actor | undefined {
  return getMarvelDataset().actors.find((a) => a.id === id);
}

export function getMarvelCharacterBySlug(slug: string): Character | undefined {
  return getMarvelDataset().characters.find((c) => c.slug === slug);
}

export function getMarvelVariants(slug: string): Character[] {
  const ds = getMarvelDataset();
  const root = ds.characters.find((c) => c.slug === slug);
  if (!root) return [];

  const parentId = root.variantOf ?? root.id ?? `char-${root.slug}`;
  return ds.characters.filter((c) => {
    const cid = c.id ?? `char-${c.slug}`;
    return cid === parentId || c.variantOf === parentId || (root.variants ?? []).includes(cid);
  });
}

export function getMarvelCounts() {
  return manifest.counts;
}
