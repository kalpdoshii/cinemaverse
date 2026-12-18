'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { QualityMode } from '@/lib/quality/qualityManager';
import { qualityManager } from '@/lib/quality/qualityManager';
import {
  DEFAULT_USER_PROGRESS,
  getStorageAdapter,
  type ArenaScoreRecord,
  type UserProgress,
} from '@/lib/storage';

export type ReducedMotionMode = 'system' | 'reduce' | 'motion';
export type TransitionKind = 'portal' | 'wipe' | 'dissolve';

interface TransitionState {
  active: boolean;
  kind: TransitionKind;
  accent: string;
  label: string;
}

interface CinemaverseState {
  // User Preferences
  soundEnabled: boolean;
  reducedMotionMode: ReducedMotionMode;
  qualityMode: QualityMode;
  grainEnabled: boolean;
  timersDisabled: boolean;
  goldEdgeActive: boolean;

  // Session / UI State
  introDone: boolean;
  activeFranchiseSlug: string | null;
  settingsOpen: boolean;
  orbitOpen: boolean;
  transition: TransitionState;

  // Persistent Progress
  progress: UserProgress;
  progressLoaded: boolean;

  // Actions
  setSoundEnabled: (enabled: boolean) => void;
  setReducedMotionMode: (mode: ReducedMotionMode) => void;
  setQualityMode: (mode: QualityMode) => void;
  setGrainEnabled: (enabled: boolean) => void;
  setTimersDisabled: (disabled: boolean) => void;
  setGoldEdgeActive: (active: boolean) => void;
  setIntroDone: (done: boolean) => void;
  setActiveFranchiseSlug: (slug: string | null) => void;
  setSettingsOpen: (open: boolean) => void;
  setOrbitOpen: (open: boolean) => void;
  startTransition: (kind: TransitionKind, label: string, accent?: string) => void;
  endTransition: () => void;

  // Progress Actions
  hydrateProgress: () => Promise<void>;
  recordHotspot: (hotspotId: string) => void;
  unlockSecret: (secretId: string) => boolean;
  unlockAchievement: (achievementId: string) => boolean;
  recordArenaRun: (record: ArenaScoreRecord) => void;
  recordUniverseVisit: (slug: string) => void;
  incrementWhatIfRuns: () => void;
}

function persistProgressAsync(progress: UserProgress) {
  void getStorageAdapter().saveProgress(progress);
}

export const useCinemaverseStore = create<CinemaverseState>()(
  persist(
    (set, get) => ({
      soundEnabled: false,
      reducedMotionMode: 'system',
      qualityMode: 'auto',
      grainEnabled: true,
      timersDisabled: false,
      goldEdgeActive: false,

      introDone: false,
      activeFranchiseSlug: null,
      settingsOpen: false,
      orbitOpen: false,
      transition: {
        active: false,
        kind: 'wipe',
        accent: '#2D6BFF',
        label: 'Navigating',
      },

      progress: DEFAULT_USER_PROGRESS,
      progressLoaded: false,

      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setReducedMotionMode: (reducedMotionMode) => set({ reducedMotionMode }),
      setQualityMode: (qualityMode) => {
        qualityManager.setMode(qualityMode);
        set({ qualityMode });
      },
      setGrainEnabled: (grainEnabled) => set({ grainEnabled }),
      setTimersDisabled: (timersDisabled) => set({ timersDisabled }),
      setGoldEdgeActive: (goldEdgeActive) => set({ goldEdgeActive }),
      setIntroDone: (introDone) => set({ introDone }),
      setActiveFranchiseSlug: (activeFranchiseSlug) => set({ activeFranchiseSlug }),
      setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
      setOrbitOpen: (orbitOpen) => set({ orbitOpen }),

      startTransition: (kind, label, accent = '#2D6BFF') =>
        set({ transition: { active: true, kind, label, accent } }),
      endTransition: () =>
        set((state) => ({ transition: { ...state.transition, active: false } })),

      hydrateProgress: async () => {
        if (get().progressLoaded) return;
        const loaded = await getStorageAdapter().loadProgress();
        set({ progress: loaded, progressLoaded: true });
      },

      recordHotspot: (hotspotId) => {
        const current = get().progress;
        if (current.discoveredHotspots.includes(hotspotId)) return;
        const updated: UserProgress = {
          ...current,
          discoveredHotspots: [...current.discoveredHotspots, hotspotId],
        };
        set({ progress: updated });
        persistProgressAsync(updated);
      },

      unlockSecret: (secretId) => {
        const current = get().progress;
        if (current.unlockedSecrets.includes(secretId)) return false;
        const updated: UserProgress = {
          ...current,
          unlockedSecrets: [...current.unlockedSecrets, secretId],
        };
        set({ progress: updated });
        persistProgressAsync(updated);
        return true;
      },

      unlockAchievement: (achievementId) => {
        const current = get().progress;
        if (current.achievements.includes(achievementId)) return false;
        const updated: UserProgress = {
          ...current,
          achievements: [...current.achievements, achievementId],
        };
        set({ progress: updated });
        persistProgressAsync(updated);
        return true;
      },

      recordArenaRun: (record) => {
        const current = get().progress;
        const updated: UserProgress = {
          ...current,
          arenaHistory: [record, ...current.arenaHistory].slice(0, 50),
          highScore: Math.max(current.highScore, record.score),
          bestStreak: Math.max(current.bestStreak, record.streak),
        };
        set({ progress: updated });
        persistProgressAsync(updated);
      },

      recordUniverseVisit: (slug) => {
        const current = get().progress;
        if (current.visitedUniverses.includes(slug)) return;
        const updated: UserProgress = {
          ...current,
          visitedUniverses: [...current.visitedUniverses, slug],
        };
        set({ progress: updated });
        persistProgressAsync(updated);
      },

      incrementWhatIfRuns: () => {
        const current = get().progress;
        const updated: UserProgress = {
          ...current,
          whatIfRuns: current.whatIfRuns + 1,
        };
        set({ progress: updated });
        persistProgressAsync(updated);
      },
    }),
    {
      name: 'cinemaverse.settings.v1',
      partialize: (state) => ({
        soundEnabled: state.soundEnabled,
        reducedMotionMode: state.reducedMotionMode,
        qualityMode: state.qualityMode,
        grainEnabled: state.grainEnabled,
        timersDisabled: state.timersDisabled,
        goldEdgeActive: state.goldEdgeActive,
      }),
    }
  )
);
