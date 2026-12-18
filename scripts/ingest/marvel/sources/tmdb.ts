import { fetchJsonWithRetry } from './cache';

export interface TmdbTitleEnrichment {
  tmdbId: number;
  title: string;
  releaseDate: string;
  runtimeMin: number | null;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  cast: {
    actorTmdbId: number;
    actorName: string;
    characterName: string;
    billing: number;
  }[];
}

interface TmdbSearchResponse {
  results: Array<{
    id: number;
    title?: string;
    name?: string;
    release_date?: string;
    first_air_date?: string;
    overview?: string;
    poster_path?: string | null;
    backdrop_path?: string | null;
  }>;
}

interface TmdbDetailsResponse {
  id: number;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  runtime?: number | null;
  episode_run_time?: number[];
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  credits?: {
    cast?: Array<{
      id: number;
      name: string;
      character?: string;
      order?: number;
    }>;
  };
}

export function hasTmdbKey(): boolean {
  return Boolean(process.env.TMDB_API_KEY && process.env.TMDB_API_KEY.trim().length > 0);
}

export async function enrichTitleFromTmdb(
  name: string,
  kind: 'film' | 'series' | 'special' | 'short' | 'animated',
  releaseYear: string,
  refresh = false
): Promise<TmdbTitleEnrichment | null> {
  const apiKey = process.env.TMDB_API_KEY?.trim();
  if (!apiKey) return null;

  const isTv = kind === 'series' || (kind === 'animated' && !name.includes('Movie'));
  const endpoint = isTv ? 'tv' : 'movie';
  const yearParam = releaseYear && /^\d{4}/.test(releaseYear)
    ? `&${isTv ? 'first_air_date_year' : 'year'}=${releaseYear.slice(0, 4)}`
    : '';

  try {
    const searchUrl = `https://api.themoviedb.org/3/search/${endpoint}?api_key=${encodeURIComponent(
      apiKey
    )}&query=${encodeURIComponent(name)}${yearParam}`;

    const search = await fetchJsonWithRetry<TmdbSearchResponse>(searchUrl, {
      cacheKey: `tmdb-search-${endpoint}-${name}-${releaseYear}`,
      refresh,
    });

    const best = search.results[0];
    if (!best) return null;

    const detailUrl = `https://api.themoviedb.org/3/${endpoint}/${best.id}?api_key=${encodeURIComponent(
      apiKey
    )}&append_to_response=credits`;

    const details = await fetchJsonWithRetry<TmdbDetailsResponse>(detailUrl, {
      cacheKey: `tmdb-detail-${endpoint}-${best.id}`,
      refresh,
    });

    return {
      tmdbId: details.id,
      title: details.title ?? details.name ?? name,
      releaseDate: details.release_date ?? details.first_air_date ?? '',
      runtimeMin: details.runtime ?? details.episode_run_time?.[0] ?? null,
      overview: details.overview ?? '',
      posterPath: details.poster_path ? `https://image.tmdb.org/t/p/w342${details.poster_path}` : null,
      backdropPath: details.backdrop_path
        ? `https://image.tmdb.org/t/p/w780${details.backdrop_path}`
        : null,
      cast: (details.credits?.cast ?? []).slice(0, 12).map((c, idx) => ({
        actorTmdbId: c.id,
        actorName: c.name,
        characterName: c.character ?? '',
        billing: c.order ?? idx,
      })),
    };
  } catch {
    return null;
  }
}
