'use client';

import React, { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Compass,
  Users,
  GitBranch,
  Clapperboard,
  Sparkles,
  Trophy,
  KeyRound,
  Settings,
  Orbit,
  X,
  Home,
  ListChecks,
  Gem,
  Grid3X3,
  Layers,
  UserCircle2,
  Film,
  CopyCheck,
} from 'lucide-react';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { useCinemaverseTransition } from './TransitionProvider';
import { useMotionPreferences } from '@/lib/a11y/MotionProvider';
import { MOTION_EASE } from '@/lib/motion/tokens';
import { cn } from '@/lib/utils/cn';

const NAV_MODULES = [
  { href: '/', label: 'Hub', icon: Home, kind: 'dissolve' as const },
  { href: '/universes', label: 'Universes', icon: Compass, kind: 'wipe' as const },
  { href: '/characters', label: 'Characters', icon: Users, kind: 'wipe' as const },
  { href: '/timeline', label: 'Multiverse', icon: GitBranch, kind: 'wipe' as const },
  { href: '/watch-order', label: 'Watch-Order', icon: ListChecks, kind: 'wipe' as const },
  { href: '/stones', label: 'Stones', icon: Gem, kind: 'rift' as const },
  { href: '/phases', label: 'Phases', icon: Layers, kind: 'wipe' as const },
  { href: '/matrix', label: 'Matrix', icon: Grid3X3, kind: 'wipe' as const },
  { href: '/variants', label: 'Variants', icon: CopyCheck, kind: 'rift' as const },
  { href: '/post-credits', label: 'Post-Credits', icon: Film, kind: 'wipe' as const },
  { href: '/scenes', label: 'Scenes', icon: Clapperboard, kind: 'wipe' as const },
  { href: '/what-if', label: 'What-If', icon: Sparkles, kind: 'rift' as const },
  { href: '/arena', label: 'Arena', icon: Trophy, kind: 'wipe' as const },
  { href: '/secrets', label: 'Secrets', icon: KeyRound, kind: 'tva-prune' as const },
  { href: '/profile', label: 'Profile', icon: UserCircle2, kind: 'dissolve' as const },
];

export function OrbitNav() {
  const pathname = usePathname();
  const orbitOpen = useCinemaverseStore((s) => s.orbitOpen);
  const setOrbitOpen = useCinemaverseStore((s) => s.setOrbitOpen);
  const setSettingsOpen = useCinemaverseStore((s) => s.setSettingsOpen);
  const { navigateWithTransition } = useCinemaverseTransition();
  const { reducedMotion } = useMotionPreferences();

  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!orbitOpen) return;
    const firstBtn = itemRefs.current[0];
    requestAnimationFrame(() => firstBtn?.focus());

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOrbitOpen(false);
        triggerRef.current?.focus();
        return;
      }

      const buttons = itemRefs.current.filter((b): b is HTMLButtonElement => Boolean(b));
      if (buttons.length === 0) return;
      const currentIdx = buttons.findIndex((b) => b === document.activeElement);

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        buttons[(currentIdx + 1 + buttons.length) % buttons.length]?.focus();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        buttons[(currentIdx - 1 + buttons.length) % buttons.length]?.focus();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const dir = e.shiftKey ? -1 : 1;
        const nextIdx =
          currentIdx === -1 ? 0 : (currentIdx + dir + buttons.length) % buttons.length;
        buttons[nextIdx]?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [orbitOpen, setOrbitOpen]);

  const handleSelect = (
    href: string,
    label: string,
    kind: 'wipe' | 'dissolve' | 'rift' | 'tva-prune'
  ) => {
    setOrbitOpen(false);
    if (href === pathname) return;
    navigateWithTransition(href, { kind, label });
  };

  return (
    <>
      <AnimatePresence>
        {orbitOpen && (
          <motion.div
            key="orbit-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.12 : 0.25 }}
            onClick={() => {
              setOrbitOpen(false);
              triggerRef.current?.focus();
            }}
            className="fixed inset-0 z-40 bg-[#030308]/75 backdrop-blur-sm"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <div
        className="fixed bottom-4 right-4 md:bottom-7 md:right-7 z-50 flex flex-col items-end gap-3"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <AnimatePresence>
          {orbitOpen && (
            <motion.nav
              key="orbit-radial-panel"
              aria-label="Orbit Module Navigation"
              role="dialog"
              aria-modal="true"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 16 }}
              animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 12 }}
              transition={{ duration: reducedMotion ? 0.15 : 0.32, ease: MOTION_EASE.cineOut }}
              className="cv-glass-strong rounded-3xl p-4 w-[min(94vw,400px)] max-h-[75dvh] overflow-y-auto border border-[#D4AF37]/30 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#D4AF37]">
                  Orbit Navigation
                </span>
                <span className="font-mono text-[11px] text-[#9EA3C7]">Arrows · Enter · Esc</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" role="menu">
                {NAV_MODULES.map((item, index) => {
                  const Icon = item.icon;
                  const active =
                    item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);

                  return (
                    <button
                      key={item.href}
                      ref={(el) => {
                        itemRefs.current[index] = el;
                      }}
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelect(item.href, item.label, item.kind)}
                      className={cn(
                        'min-h-[44px] flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-medium transition-colors cursor-pointer text-left',
                        active
                          ? 'cv-btn-accent'
                          : 'bg-white/5 text-[#F3F4FF] hover:bg-white/10 border border-white/10'
                      )}
                    >
                      <Icon className="w-4 h-4 shrink-0 text-[#D4AF37]" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="cv-hairline-gold my-3" aria-hidden="true" />

              <div className="flex items-center justify-between gap-2">
                <button
                  ref={(el) => {
                    itemRefs.current[NAV_MODULES.length] = el;
                  }}
                  type="button"
                  onClick={() => {
                    setOrbitOpen(false);
                    setSettingsOpen(true);
                  }}
                  className="min-h-[44px] flex-1 flex items-center justify-center gap-2 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm text-[#F3F4FF] cursor-pointer"
                >
                  <Settings className="w-4 h-4 text-[#9EA3C7]" aria-hidden="true" />
                  <span>Observatory Settings</span>
                </button>
                <button
                  ref={(el) => {
                    itemRefs.current[NAV_MODULES.length + 1] = el;
                  }}
                  type="button"
                  aria-label="Close Orbit Navigation"
                  onClick={() => {
                    setOrbitOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 text-[#F3F4FF] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Open Observatory Settings"
            onClick={() => setSettingsOpen(true)}
            data-magnetic="true"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full cv-glass-strong border border-white/15 hover:border-[#D4AF37]/60 text-[#F3F4FF] cursor-pointer shadow-lg"
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            ref={triggerRef}
            type="button"
            aria-expanded={orbitOpen}
            aria-label={orbitOpen ? 'Close Orbit Navigation' : 'Open Orbit Navigation'}
            onClick={() => setOrbitOpen(!orbitOpen)}
            data-magnetic="true"
            className="min-h-[52px] px-4 inline-flex items-center gap-2.5 rounded-full cv-glass-strong border border-[#D4AF37]/50 hover:border-[#D4AF37] text-[#F3F4FF] shadow-[0_0_28px_-6px_var(--cv-u-accent)] cursor-pointer"
          >
            <Orbit
              className={cn(
                'w-5 h-5 text-[#D4AF37] transition-transform duration-300',
                orbitOpen && 'rotate-90'
              )}
              aria-hidden="true"
            />
            <span className="font-mono text-xs uppercase tracking-[0.2em]">Orbit</span>
          </button>
        </div>
      </div>
    </>
  );
}
