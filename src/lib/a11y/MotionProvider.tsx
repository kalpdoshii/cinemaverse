'use client';

import React, { createContext, useContext, useEffect, useSyncExternalStore } from 'react';
import { MotionConfig } from 'framer-motion';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';

interface MotionContextValue {
  reducedMotion: boolean;
  systemPrefersReduced: boolean;
}

const MotionContext = createContext<MotionContextValue>({
  reducedMotion: false,
  systemPrefersReduced: false,
});

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getServerReducedMotionSnapshot() {
  return false;
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const reducedMotionMode = useCinemaverseStore((s) => s.reducedMotionMode);
  const goldEdgeActive = useCinemaverseStore((s) => s.goldEdgeActive);
  const systemPrefersReduced = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot
  );

  const reducedMotion =
    reducedMotionMode === 'reduce' ? true : reducedMotionMode === 'motion' ? false : systemPrefersReduced;

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = reducedMotion ? 'true' : 'false';
  }, [reducedMotion]);

  useEffect(() => {
    if (goldEdgeActive) {
      document.documentElement.dataset.cosmetic = 'gold-edge';
    } else {
      delete document.documentElement.dataset.cosmetic;
    }
  }, [goldEdgeActive]);

  return (
    <MotionContext.Provider value={{ reducedMotion, systemPrefersReduced }}>
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>{children}</MotionConfig>
    </MotionContext.Provider>
  );
}

export function useMotionPreferences() {
  return useContext(MotionContext);
}
