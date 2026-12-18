'use client';

import React, { createContext, useCallback, useContext, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { useCinemaverseStore, type TransitionKind } from '@/store/useCinemaverseStore';
import { useMotionPreferences } from '@/lib/a11y/MotionProvider';
import { useAnnouncer } from '@/lib/a11y/AnnouncerProvider';
import { getTransitionTiming, MOTION_DURATION_MS } from '@/lib/motion/tokens';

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

      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }

      startTransition(kind, label, accent);
      announce(`Transitioning to ${label}`);

      const leadMs = reducedMotion
        ? 120
        : kind === 'portal'
          ? 520
          : kind === 'wipe'
            ? 320
            : 160;

      const totalMs = Math.min(
        MOTION_DURATION_MS.maxTransition,
        reducedMotion ? 240 : leadMs + 420
      );

      window.setTimeout(() => {
        router.push(href);
        // Move focus to main landmark after transition settles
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

  const timing = getTransitionTiming(reducedMotion, transition.kind);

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
            transition={{ duration: timing.duration * 0.45, ease: timing.ease }}
            className="fixed inset-0 z-[80] pointer-events-none flex items-center justify-center overflow-hidden bg-[#030308]/95"
          >
            {!reducedMotion && transition.kind === 'portal' && (
              <motion.div
                initial={{ scale: 0.2, opacity: 0.4 }}
                animate={{ scale: 3.4, opacity: 1 }}
                exit={{ scale: 4.5, opacity: 0 }}
                transition={{ duration: 0.85, ease: timing.ease }}
                style={{
                  borderColor: transition.accent,
                  boxShadow: `0 0 120px 24px ${transition.accent}`,
                }}
                className="w-56 h-56 rounded-full border-2"
              />
            )}
            {!reducedMotion && transition.kind === 'wipe' && (
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                exit={{ scaleX: 0 }}
                transition={{ duration: 0.55, ease: timing.ease }}
                style={{
                  background: `linear-gradient(90deg, transparent, ${transition.accent}33, #0A0B1E)`,
                }}
                className="absolute inset-0 origin-left"
              />
            )}
            <div className="relative z-10 text-center px-6">
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
                {transition.kind === 'portal' ? 'Dimensional Shift' : 'Sequence'}
              </p>
              <p className="mt-2 font-display text-2xl md:text-3xl text-[#F3F4FF]">
                {transition.label}
              </p>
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
