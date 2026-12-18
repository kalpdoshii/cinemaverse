import {
  DEFAULT_USER_PROGRESS,
  type LeaderboardEntry,
  type StorageAdapter,
  type UserProgress,
  UserProgressSchema,
} from './types';

const PROGRESS_KEY = 'cinemaverse.progress.v1';
const LEADERBOARD_KEY = 'cinemaverse.leaderboard.v1';

const SEED_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'seed-1', alias: 'Archivist Prime', score: 2450, game: 'quiz', createdAt: '2026-01-10T12:00:00Z' },
  { id: 'seed-2', alias: 'Watcher-07', score: 1980, game: 'timeline', createdAt: '2026-01-14T15:30:00Z' },
  { id: 'seed-3', alias: 'BakerStreet42', score: 1720, game: 'clue', createdAt: '2026-02-01T09:15:00Z' },
];

export class LocalStorageAdapter implements StorageAdapter {
  readonly mode = 'local' as const;

  async loadProgress(): Promise<UserProgress> {
    if (typeof window === 'undefined') return DEFAULT_USER_PROGRESS;
    try {
      const raw = window.localStorage.getItem(PROGRESS_KEY);
      if (!raw) return DEFAULT_USER_PROGRESS;
      const parsed = UserProgressSchema.safeParse(JSON.parse(raw));
      return parsed.success ? parsed.data : DEFAULT_USER_PROGRESS;
    } catch {
      return DEFAULT_USER_PROGRESS;
    }
  }

  async saveProgress(progress: UserProgress): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      const validated = UserProgressSchema.parse(progress);
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(validated));
    } catch {
      // Ignore storage quota or serialization failures gracefully
    }
  }

  async getLeaderboard(limit = 10): Promise<LeaderboardEntry[]> {
    if (typeof window === 'undefined') return SEED_LEADERBOARD.slice(0, limit);
    try {
      const raw = window.localStorage.getItem(LEADERBOARD_KEY);
      const existing: LeaderboardEntry[] = raw ? JSON.parse(raw) : SEED_LEADERBOARD;
      return [...existing].sort((a, b) => b.score - a.score).slice(0, limit);
    } catch {
      return SEED_LEADERBOARD.slice(0, limit);
    }
  }

  async submitScore(entry: Omit<LeaderboardEntry, 'id' | 'createdAt'>): Promise<LeaderboardEntry> {
    const newEntry: LeaderboardEntry = {
      ...entry,
      id: `local-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    if (typeof window !== 'undefined') {
      try {
        const current = await this.getLeaderboard(50);
        const updated = [newEntry, ...current].sort((a, b) => b.score - a.score).slice(0, 25);
        window.localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage write errors
      }
    }
    return newEntry;
  }
}
