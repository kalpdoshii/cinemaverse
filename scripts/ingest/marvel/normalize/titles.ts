import type { Title } from '../../../../src/data/schema';
import type { RawTitleInput } from '../types';

export function slugifyId(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function normalizeTitle(raw: RawTitleInput): Title {
  const id = raw.id || slugifyId(raw.name);
  const cast = (raw.cast ?? [])
    .slice()
    .sort((a, b) => a.billing - b.billing)
    .map((c) => ({
      actorId: `actor-${slugifyId(c.actorName)}`,
      characterId: c.characterName ? `char-${slugifyId(c.characterName)}` : undefined,
      billing: c.billing,
    }));

  return {
    id,
    kind: raw.kind,
    name: raw.name.trim(),
    phase: raw.phase ?? null,
    saga: raw.saga ?? null,
    releaseDate: raw.releaseDate,
    inUniverseStart: raw.inUniverseStart ?? null,
    inUniverseSortKey: raw.inUniverseSortKey,
    runtimeMin: raw.runtimeMin ?? null,
    seasons: raw.seasons,
    postCreditScenes: raw.postCreditScenes ?? null,
    canonStatus: raw.canonStatus,
    canonNote: raw.canonNote,
    tmdbId: raw.tmdbId ?? null,
    cast,
    posterPath: raw.posterPath ?? null,
    backdropPath: raw.backdropPath ?? null,
    overview: raw.overview,
    consequences: raw.consequences,
    prov: raw.prov,
  };
}

export function inferSaga(phase: number | null | undefined): 'infinity' | 'multiverse' | 'other' | null {
  if (!phase) return 'other';
  if (phase >= 1 && phase <= 3) return 'infinity';
  if (phase >= 4 && phase <= 6) return 'multiverse';
  return 'other';
}
