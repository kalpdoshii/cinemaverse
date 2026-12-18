import { z } from 'zod';

export const TmdbMediaSummarySchema = z.object({
  id: z.number().int(),
  title: z.string(),
  kind: z.enum(['movie', 'tv']),
  releaseDate: z.string(),
  overview: z.string(),
  posterPath: z.string().nullable(),
  voteAverage: z.number().optional(),
  source: z.enum(['tmdb', 'mock']),
  attribution: z.string(),
});

export type TmdbMediaSummary = z.infer<typeof TmdbMediaSummarySchema>;

export interface TmdbClientResult {
  ok: true;
  data: TmdbMediaSummary[];
  mode: 'tmdb' | 'mock';
  attribution: string;
}

export interface TmdbClientError {
  ok: false;
  error: string;
  mode: 'tmdb' | 'mock';
}

export type TmdbResponse = TmdbClientResult | TmdbClientError;
