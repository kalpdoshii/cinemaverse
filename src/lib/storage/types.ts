import { z } from 'zod';

export const ArenaScoreRecordSchema = z.object({
  id: z.string(),
  game: z.enum(['clue', 'silhouette', 'dialogue', 'timeline', 'quiz']),
  franchise: z.string(),
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  score: z.number().int().nonnegative(),
  streak: z.number().int().nonnegative(),
  accuracy: z.number().min(0).max(1),
  playedAt: z.string(),
});

export const UserProgressSchema = z.object({
  discoveredHotspots: z.array(z.string()),
  unlockedSecrets: z.array(z.string()),
  achievements: z.array(z.string()),
  arenaHistory: z.array(ArenaScoreRecordSchema),
  highScore: z.number().int().nonnegative(),
  bestStreak: z.number().int().nonnegative(),
  visitedUniverses: z.array(z.string()),
  whatIfRuns: z.number().int().nonnegative(),
});

export type ArenaScoreRecord = z.infer<typeof ArenaScoreRecordSchema>;
export type UserProgress = z.infer<typeof UserProgressSchema>;

export interface LeaderboardEntry {
  id: string;
  alias: string;
  score: number;
  game: string;
  createdAt: string;
}

export interface StorageAdapter {
  readonly mode: 'local' | 'supabase';
  loadProgress(): Promise<UserProgress>;
  saveProgress(progress: UserProgress): Promise<void>;
  getLeaderboard(limit?: number): Promise<LeaderboardEntry[]>;
  submitScore(entry: Omit<LeaderboardEntry, 'id' | 'createdAt'>): Promise<LeaderboardEntry>;
}

export const DEFAULT_USER_PROGRESS: UserProgress = {
  discoveredHotspots: [],
  unlockedSecrets: [],
  achievements: [],
  arenaHistory: [],
  highScore: 0,
  bestStreak: 0,
  visitedUniverses: [],
  whatIfRuns: 0,
};
