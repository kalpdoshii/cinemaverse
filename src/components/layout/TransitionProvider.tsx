'use client';

import React, { createContext, useCallback, useContext, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { useCinemaverseStore, type TransitionKind } from '@/store/useCinemaverseStore';
import { useMotionPreferences } from '@/lib/a11y/MotionProvider';
import { useAnnouncer } from '@/lib/a11y/AnnouncerProvider';
import { MOTION_DURATION_MS, MOTION_EASE } from '@/lib/motion/tokens';

interface TransitionContextValue {
  navigateWithTransition: (
    href: string,
    options?: { kind?: TransitionKind; label?: string; accent?: string }
  ) => void;
}

const TransitionContext = createContext<TransitionContextValue>({
  navigateWithTransition: () => {},
});

export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { reducedMotion } = useMotionPreferences();
  const { announce } = useAnnouncer();
  const transition = useCinemaverseStore((s) => s.transition);
  const startTransition = useCinemaverseStore((s) => s.startTransition);
  const endTransition = useCinemaverseStore((s) => s.endTransition);
  const timerRef = useRef<number | null>(null);

  const navigateWithTransition = useCallback(
    (
      href: string,
      options?: { kind?: TransitionKind; label?: string; accent?: string }
    ) => {
      const kind = options?.kind ?? 'wipe';
      const label = options?.label ?? 'Navigating';
      const accent = options?.accent ?? '#2D6BFF';

      if (timerRef.current) window.clearTimeout(timerRef.current);

      startTransition(kind, label, accent);
      announce(`Transitioning to ${label}`);

      const leadMs = reducedMotion
        ? 100
        : kind === 'portal' || kind === 'rift'
          ? 480
          : kind === 'tva-prune'
            ? 380
            : kind === 'wipe'
              ? 300
              : 160;

      const totalMs = Math.min(
        MOTION_DURATION_MS.maxTransition,
        reducedMotion ? 220 : leadMs + 420
      );

      window.setTimeout(() => {
        router.push(href);
        requestAnimationFrame(() => {
          const main = document.getElementById('main-content');
          main?.focus({ preventScroll: true });
        });
      }, leadMs);

      timerRef.current = window.setTimeout(() => {
        endTransition();
      }, totalMs);
    },
    [announce, endTransition, reducedMotion, router, startTransition]
  );

  return (
    <TransitionContext.Provider value={{ navigateWithTransition }}>
      {children}
      <AnimatePresence>
        {transition.active && (
          <motion.div
            key="cv-transition-overlay"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.12 : 0.35, ease: MOTION_EASE.cineOut }}
            className="fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-[#030308]/95"
          >
            {/* Portal Dive */}
            {!reducedMotion && transition.kind === 'portal' && (
              <motion.div
                initial={{ scale: 0.2, opacity: 0.4 }}
                animate={{ scale: 3.4, opacity: 1 }}
                exit={{ scale: 4.5, opacity: 0 }}
                transition={{ duration: 0.85, ease: MOTION_EASE.cineInOut }}
                style={{
                  borderColor: transition.accent,
                  boxShadow: `0 0 120px 24px ${transition.accent}`,
                }}
                className="w-56 h-56 rounded-full border-2 pointer-events-none"
              />
            )}

            {/* Cosmic Multiversal Rift (Marvel & Variant Jumps) */}
            {!reducedMotion && transition.kind === 'rift' && (
              <>
                <motion.div
                  initial={{ scaleY: 0.05, rotate: -14, opacity: 0.2 }}
                  animate={{ scaleY: 1.6, rotate: 0, opacity: 0.9 }}
                  exit={{ scaleX: 3, opacity: 0 }}
                  transition={{ duration: 0.75, ease: MOTION_EASE.cineInOut }}
                  style={{
                    background: `linear-gradient(180deg, transparent, ${transition.accent}, #8B4DFF, transparent)`,
                    boxShadow: `0 0 90px 18px ${transition.accent}`,
                  }}
                  className="absolute w-2.5 h-[120vh] pointer-events-none"
                />
                <motion.div
                  initial={{ scale: 0.4, opacity: 0.3 }}
                  animate={{ scale: 2.2, opacity: 0.7 }}
                  transition={{ duration: 0.75, ease: MOTION_EASE.cineOut }}
                  className="absolute w-80 h-80 rounded-full border border-[#8B4DFF]/60 pointer-events-none"
                />
              </>
            )}

            {/* TVA Pruning Line */}
            {!reducedMotion && transition.kind === 'tva-prune' && (
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: MOTION_EASE.cineInOut }}
                className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#F59E0B] to-transparent shadow-[0_0_40px_10px_#F59E0B] pointer-events-none"
              />
            )}

            {/* Shader Wipe */}
            {!reducedMotion && transition.kind === 'wipe' && (
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                exit={{ scaleX: 0 }}
                transition={{ duration: 0.55, ease: MOTION_EASE.cineInOut }}
                style={{
                  background: `linear-gradient(90deg, transparent, ${transition.accent}33, #0A0B1E)`,
                }}
                className="absolute inset-0 origin-left pointer-events-none"
              />
            )}

            <div className="relative z-10 text-center px-6">
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
                {transition.kind === 'rift'
                  ? 'Multiversal Rift'
                  : transition.kind === 'tva-prune'
                    ? 'Temporal Reset'
                    : transition.kind === 'portal'
                      ? 'Dimensional Shift'
                      : 'Sequence'}
              </p>
              <p className="mt-2 font-display text-2xl md:text-3xl text-[#F3F4FF]">
                {transition.label}
              </p>
              <button
                type="button"
                onClick={endTransition}
                className="mt-4 px-3 py-1 rounded-full text-xs font-mono text-[#9EA3C7] border border-white/15 hover:text-[#F3F4FF] cursor-pointer"
              >
                Skip Transition
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </TransitionContext.Provider>
  );
}

export function useCinemaverseTransition() {
  return useContext(TransitionContext);
}
