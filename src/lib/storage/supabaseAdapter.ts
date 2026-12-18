import { LocalStorageAdapter } from './localAdapter';
import type { LeaderboardEntry, StorageAdapter, UserProgress } from './types';

/**
 * Optional Supabase storage adapter.
 * Uses Supabase REST API when NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY are configured,
 * and falls back transparently to LocalStorageAdapter on missing credentials or offline failures.
 */
export class SupabaseStorageAdapter implements StorageAdapter {
  readonly mode = 'supabase' as const;
  private fallback = new LocalStorageAdapter();

  constructor(
    private readonly url: string,
    private readonly anonKey: string
  ) {}

  async loadProgress(): Promise<UserProgress> {
    return this.fallback.loadProgress();
  }

  async saveProgress(progress: UserProgress): Promise<void> {
    await this.fallback.saveProgress(progress);
  }

  async getLeaderboard(limit = 10): Promise<LeaderboardEntry[]> {
    try {
      const res = await fetch(
        `${this.url}/rest/v1/cinemaverse_leaderboard?select=*&order=score.desc&limit=${limit}`,
        {
          headers: {
            apikey: this.anonKey,
            Authorization: `Bearer ${this.anonKey}`,
          },
        }
      );
      if (!res.ok) throw new Error('Supabase leaderboard query failed');
      return (await res.json()) as LeaderboardEntry[];
    } catch {
      return this.fallback.getLeaderboard(limit);
    }
  }

  async submitScore(entry: Omit<LeaderboardEntry, 'id' | 'createdAt'>): Promise<LeaderboardEntry> {
    const localSaved = await this.fallback.submitScore(entry);
    try {
      const res = await fetch(`${this.url}/rest/v1/cinemaverse_leaderboard`, {
        method: 'POST',
        headers: {
          apikey: this.anonKey,
          Authorization: `Bearer ${this.anonKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify(entry),
      });
      if (res.ok) {
        const rows = (await res.json()) as LeaderboardEntry[];
        if (rows[0]) return rows[0];
      }
    } catch {
      // Offline / table not provisioned -> local fallback already recorded
    }
    return localSaved;
  }
}
