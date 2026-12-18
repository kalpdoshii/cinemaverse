import { beforeEach, describe, expect, it } from 'vitest';
import { LocalStorageAdapter } from '@/lib/storage/localAdapter';
import { DEFAULT_USER_PROGRESS } from '@/lib/storage/types';
import { QualityManager } from '@/lib/quality/qualityManager';
import { fetchFranchiseMedia } from '@/lib/api/tmdb';

describe('Storage, QualityManager, and TMDB mock fallback', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('persists and reloads user progress via LocalStorageAdapter', async () => {
    const adapter = new LocalStorageAdapter();
    const initial = await adapter.loadProgress();
    expect(initial).toEqual(DEFAULT_USER_PROGRESS);

    await adapter.saveProgress({
      ...DEFAULT_USER_PROGRESS,
      highScore: 420,
      unlockedSecrets: ['secret-konami-vault'],
    });

    const reloaded = await adapter.loadProgress();
    expect(reloaded.highScore).toBe(420);
    expect(reloaded.unlockedSecrets).toContain('secret-konami-vault');
  });

  it('adapts quality tier downward when frame time stays over budget for 2s', () => {
    const qm = new QualityManager('auto');
    qm.setMode('high');
    expect(qm.getConfig().particleCount).toBe(20000);

    qm.setMode('auto');
    const startTier = qm.getConfig().tier;
    // Simulate 2.1 seconds of slow frames (35ms per frame)
    qm.recordFrameDelta(0.035, 1000);
    qm.recordFrameDelta(0.035, 3200);
    const degraded = qm.getConfig().tier;
    expect(['medium', 'low']).toContain(degraded);
    if (startTier === 'high') {
      expect(degraded).toBe('medium');
    }
  });

  it('returns mock adapter results when TMDB_API_KEY is absent', async () => {
    const prev = process.env.TMDB_API_KEY;
    delete process.env.TMDB_API_KEY;
    const res = await fetchFranchiseMedia('mcu', { collectionIds: [86311] });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.mode).toBe('mock');
      expect(res.data.length).toBeGreaterThan(0);
    }
    if (prev) process.env.TMDB_API_KEY = prev;
  });
});
