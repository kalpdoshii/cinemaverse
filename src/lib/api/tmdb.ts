import { z } from 'zod';
import { apiCache } from './cache';
import { getMockFranchiseMedia } from './mockAdapter';
import { TmdbMediaSummarySchema, type TmdbMediaSummary, type TmdbResponse } from './types';

const TmdbRawCollectionSchema = z.object({
  parts: z
    .array(
      z.object({
        id: z.number().int(),
        title: z.string(),
        release_date: z.string().optional().default(''),
        overview: z.string().optional().default(''),
        poster_path: z.string().nullable().optional().default(null),
        vote_average: z.number().optional(),
      })
    )
    .optional()
    .default([]),
});

const TmdbRawTvSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  first_air_date: z.string().optional().default(''),
  overview: z.string().optional().default(''),
  poster_path: z.string().nullable().optional().default(null),
  vote_average: z.number().optional(),
});

async function fetchWithBackoff(url: string, attempts = 3): Promise<Response> {
  let delayMs = 250;
  for (let i = 0; i < attempts; i++) {
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (res.ok) return res;
    if (res.status !== 429 && res.status < 500) {
      throw new Error(`TMDB HTTP ${res.status}`);
    }
    await new Promise((r) => setTimeout(r, delayMs));
    delayMs *= 2;
  }
  throw new Error('TMDB rate limit or server failure after retries');
}

/**
 * Server-only TMDB fetcher with automatic mock adapter fallback, Zod validation,
 * in-memory caching, and exponential backoff.
 */
export async function fetchFranchiseMedia(
  slug: string,
  tmdb?: { collectionIds?: number[]; tvIds?: number[] }
): Promise<TmdbResponse> {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    return getMockFranchiseMedia(slug);
  }

  const cacheKey = `tmdb:franchise:${slug}`;
  const cached = apiCache.get<TmdbMediaSummary[]>(cacheKey);
  if (cached) {
    return {
      ok: true,
      data: cached,
      mode: 'tmdb',
      attribution: 'This product uses the TMDB API but is not endorsed or certified by TMDB.',
    };
  }

  try {
    const items: TmdbMediaSummary[] = [];

    for (const cid of tmdb?.collectionIds ?? []) {
      const res = await fetchWithBackoff(
        `https://api.themoviedb.org/3/collection/${cid}?api_key=${encodeURIComponent(apiKey)}`
      );
      const parsed = TmdbRawCollectionSchema.parse(await res.json());
      for (const part of parsed.parts) {
        items.push(
          TmdbMediaSummarySchema.parse({
            id: part.id,
            title: part.title,
            kind: 'movie',
            releaseDate: part.release_date || 'TBA',
            overview: part.overview || 'No synopsis available.',
            posterPath: part.poster_path ? `https://image.tmdb.org/t/p/w342${part.poster_path}` : null,
            voteAverage: part.vote_average,
            source: 'tmdb',
            attribution: 'TMDB',
          })
        );
      }
    }

    for (const tid of tmdb?.tvIds ?? []) {
      const res = await fetchWithBackoff(
        `https://api.themoviedb.org/3/tv/${tid}?api_key=${encodeURIComponent(apiKey)}`
      );
      const parsed = TmdbRawTvSchema.parse(await res.json());
      items.push(
        TmdbMediaSummarySchema.parse({
          id: parsed.id,
          title: parsed.name,
          kind: 'tv',
          releaseDate: parsed.first_air_date || 'TBA',
          overview: parsed.overview || 'No synopsis available.',
          posterPath: parsed.poster_path ? `https://image.tmdb.org/t/p/w342${parsed.poster_path}` : null,
          voteAverage: parsed.vote_average,
          source: 'tmdb',
          attribution: 'TMDB',
        })
      );
    }

    if (items.length === 0) {
      return getMockFranchiseMedia(slug);
    }

    apiCache.set(cacheKey, items);
    return {
      ok: true,
      data: items,
      mode: 'tmdb',
      attribution: 'This product uses the TMDB API but is not endorsed or certified by TMDB.',
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unknown TMDB error',
      mode: 'tmdb',
    };
  }
}
