import type { CanonStatus, Provenance } from '../../../src/data/schema';

export interface IngestCliOptions {
  only: Set<string> | null;
  refresh: boolean;
}

export interface RawTitleInput {
  id: string;
  kind: 'film' | 'series' | 'special' | 'short' | 'animated';
  name: string;
  phase?: number | null;
  saga?: 'infinity' | 'multiverse' | 'other' | null;
  releaseDate: string;
  inUniverseStart?: string | null;
  inUniverseSortKey?: number;
  runtimeMin?: number | null;
  seasons?: { n: number; episodes: number; releaseDate: string }[];
  postCreditScenes?: { count: number; notes?: string } | null;
  canonStatus: CanonStatus;
  canonNote?: string;
  tmdbId?: number | null;
  posterPath?: string | null;
  backdropPath?: string | null;
  overview?: string;
  consequences?: string[];
  cast?: { actorName: string; actorTmdbId?: number | null; characterName?: string; billing: number }[];
  prov: Provenance;
}
