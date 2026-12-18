import type { ExtendedMarvelSnapshot } from '../../../src/data/schema';

/**
 * Merges machine-generated TMDB/Wikipedia layer with curated lore layer.
 * Curated fields win on conflict; arrays are sorted deterministically for idempotent snapshots.
 */
export function mergeMarvelLayers(
  generated: Partial<ExtendedMarvelSnapshot>,
  curated: ExtendedMarvelSnapshot
): ExtendedMarvelSnapshot {
  const genTitlesById = new Map((generated.titles ?? []).map((t) => [t.id, t]));

  const titles = curated.titles
    .map((ct) => {
      const gt = genTitlesById.get(ct.id);
      if (!gt) return ct;
      return {
        ...gt,
        ...ct,
        tmdbId: ct.tmdbId ?? gt.tmdbId ?? null,
        runtimeMin: ct.runtimeMin ?? gt.runtimeMin ?? null,
        posterPath: ct.posterPath ?? gt.posterPath ?? null,
        backdropPath: ct.backdropPath ?? gt.backdropPath ?? null,
        cast: ct.cast.length > 0 ? ct.cast : gt.cast,
      };
    })
    .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate) || a.id.localeCompare(b.id));

  const actors = [...curated.actors].sort((a, b) => a.id.localeCompare(b.id));
  const characters = [...curated.characters].sort((a, b) => a.slug.localeCompare(b.slug));
  const artifacts = [...curated.artifacts].sort((a, b) => a.id.localeCompare(b.id));
  const places = [...curated.places].sort((a, b) => a.id.localeCompare(b.id));
  const branches = [...curated.branches].sort((a, b) => a.id.localeCompare(b.id));
  const events = [...curated.events].sort((a, b) => a.sortKey - b.sortKey || a.id.localeCompare(b.id));

  return {
    snapshotDate: curated.snapshotDate,
    titles,
    actors,
    characters,
    artifacts,
    places,
    branches,
    events,
  };
}
