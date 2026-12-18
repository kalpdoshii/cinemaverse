'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useMotionPreferences } from '@/lib/a11y/MotionProvider';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { MOTION_EASE } from '@/lib/motion/tokens';

const SESSION_KEY = 'cinemaverse.intro.v1';

export function IntroSequence({
  open,
  onComplete,
}: {
  open: boolean;
  onComplete: () => void;
}) {
  const { reducedMotion } = useMotionPreferences();
  const soundEnabled = useCinemaverseStore((s) => s.soundEnabled);
  const setSoundEnabled = useCinemaverseStore((s) => s.setSoundEnabled);
  const [beat, setBeat] = useState<1 | 2 | 3 | 4>(1);

  const handleFinish = React.useCallback(
    (status: 'completed' | 'skipped') => {
      try {
        sessionStorage.setItem(SESSION_KEY, status);
      } catch {
        // Ignore sessionStorage restrictions
      }
      onComplete();
    },
    [onComplete]
  );

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleFinish('skipped');
      }
    };
    window.addEventListener('keydown', onKeyDown);

    if (reducedMotion) {
      const t = window.setTimeout(() => setBeat(4), 350);
      return () => {
        window.removeEventListener('keydown', onKeyDown);
        window.clearTimeout(t);
      };
    }

    const t1 = window.setTimeout(() => setBeat(2), 1100);
    const t2 = window.setTimeout(() => setBeat(3), 2700);
    const t3 = window.setTimeout(() => setBeat(4), 4300);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [open, reducedMotion, handleFinish]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="cv-intro"
          role="dialog"
          aria-modal="true"
          aria-label="Cinemaverse Entry Sequence"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: 'none' }}
          transition={{ duration: reducedMotion ? 0.15 : 0.35, ease: MOTION_EASE.cineOut }}
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-[#030308] text-[#F3F4FF] p-5 sm:p-8 overflow-hidden"
        >
          {/* Top Bar: Photosensitivity Notice + Controls (visible from frame 1) */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-mono text-[#9EA3C7] max-w-md">
              Visual Notice: Smooth luminous transitions (&lt; 1Hz, no strobe flashing).
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-pressed={soundEnabled}
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="min-h-[44px] px-3.5 inline-flex items-center gap-2 rounded-full cv-glass text-xs font-mono text-[#F3F4FF] border border-white/15 hover:border-[#D4AF37]/60 cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4 text-[#9EA3C7]" aria-hidden="true" />
                )}
                <span>{soundEnabled ? 'Hum On' : 'Audio Muted'}</span>
              </button>

              <Button
                variant="gold"
                size="sm"
                onClick={() => handleFinish('skipped')}
                aria-label="Skip intro sequence"
              >
                Skip Intro (Esc)
              </Button>
            </div>
          </div>

          {/* Center Cinematic Sequence */}
          <div className="relative flex-1 flex flex-col items-center justify-center text-center select-none">
            {/* Beat 1: Single point of light */}
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.4, opacity: 0.7 }}
              animate={
                beat === 1
                  ? { scale: 1, opacity: 1 }
                  : beat === 2
                    ? { scale: 18, opacity: 0.2 }
                    : { scale: 28, opacity: 0.12 }
              }
              transition={{ duration: reducedMotion ? 0.15 : 1.3, ease: MOTION_EASE.cineOut }}
              className="absolute w-6 h-6 rounded-full bg-[radial-gradient(circle,#F3F4FF_0%,#2D6BFF_45%,transparent_75%)] blur-[2px]"
            />

            {/* Beat 3: Constellation Orbital Rings */}
            {beat >= 3 && (
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, scale: 1.4 }}
                animate={{ opacity: 0.55, scale: 1 }}
                transition={{ duration: reducedMotion ? 0.2 : 1.2, ease: MOTION_EASE.cineOut }}
                className="absolute w-[min(78vw,560px)] h-[min(78vw,560px)] rounded-full border border-[#2D6BFF]/30 shadow-[0_0_90px_-20px_rgba(45,107,255,0.4)]"
              >
                <div className="absolute inset-8 rounded-full border border-[#8B4DFF]/25" />
                <div className="absolute inset-20 rounded-full border border-[#D4AF37]/20" />
              </motion.div>
            )}

            {/* Beat 2+: Shader-style Typography Reveal */}
            {beat >= 2 && (
              <motion.div
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, letterSpacing: '0.45em', filter: 'blur(10px)' }}
                animate={{ opacity: 1, letterSpacing: '0.18em', filter: 'blur(0px)' }}
                transition={{ duration: reducedMotion ? 0.25 : 1.1, ease: MOTION_EASE.cineOut }}
                className="relative z-10"
              >
                <p className="font-mono text-xs uppercase tracking-[0.35em] text-[#D4AF37] mb-4">
                  Nine Realities · One Observatory
                </p>
                <h1 className="font-display text-[clamp(2.3rem,7vw,5.4rem)] font-bold text-[#F3F4FF] leading-none">
                  CINEMAVERSE
                </h1>
              </motion.div>
            )}

            {/* Beat 4: Tagline + Enter CTA */}
            {beat >= 4 && (
              <motion.div
                initial={{ opacity: 0, y: reducedMotion ? 0 : 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reducedMotion ? 0.2 : 0.7, ease: MOTION_EASE.cineOut }}
                className="relative z-10 mt-6 flex flex-col items-center gap-6"
              >
                <p className="text-lg sm:text-xl text-[#9EA3C7] tracking-wide">
                  Beyond the Screen
                </p>
                <Button
                  size="lg"
                  onClick={() => handleFinish('completed')}
                  className="px-8"
                >
                  <span>Enter the Observatory</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </motion.div>
            )}
          </div>

          {/* Bottom Timeline Progress Bar */}
          <div className="relative z-20 flex items-center justify-between text-xs font-mono text-[#9EA3C7]">
            <span>Phase {beat} / 4</span>
            <span>Press Enter or Escape to proceed</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
