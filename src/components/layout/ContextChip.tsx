'use client';

import React, { useEffect, useState } from 'react';
import { ChevronDown, Globe2, Search, Shield, Sparkles, X } from 'lucide-react';
import { getAllFranchises, getFranchiseBundle } from '@/data/franchises';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { useCinemaverseTransition } from './TransitionProvider';
import { cn } from '@/lib/utils/cn';

export function ContextChip({ isMockMode }: { isMockMode: boolean }) {
  const activeSlug = useCinemaverseStore((s) => s.activeFranchiseSlug);
  const setActiveSlug = useCinemaverseStore((s) => s.setActiveFranchiseSlug);
  const activeBranchId = useCinemaverseStore((s) => s.activeBranchId);
  const setActiveBranchId = useCinemaverseStore((s) => s.setActiveBranchId);
  const spoilerShield = useCinemaverseStore((s) => s.spoilerShield);
  const setCommandPaletteOpen = useCinemaverseStore((s) => s.setCommandPaletteOpen);
  const unlockSecret = useCinemaverseStore((s) => s.unlockSecret);
  const { navigateWithTransition } = useCinemaverseTransition();

  const [open, setOpen] = useState(false);
  const [crestClicks, setCrestClicks] = useState(0);

  const franchises = getAllFranchises();
  const activeBundle = activeSlug ? getFranchiseBundle(activeSlug) : undefined;
  const activeTheme = activeBundle?.franchise.theme;

  useEffect(() => {
    if (activeTheme) {
      document.documentElement.style.setProperty('--cv-u-accent', activeTheme.accent);
      document.documentElement.style.setProperty('--cv-u-fog', activeTheme.fog);
      document.documentElement.style.setProperty('--cv-u-particle', activeTheme.particle);
    } else {
      document.documentElement.style.setProperty('--cv-u-accent', '#2D6BFF');
      document.documentElement.style.setProperty('--cv-u-fog', '#0A0B1E');
      document.documentElement.style.setProperty('--cv-u-particle', '#8B4DFF');
    }
  }, [activeTheme]);

  const handleCrestTap = () => {
    const next = crestClicks + 1;
    setCrestClicks(next);
    if (next >= 3) {
      unlockSecret('secret-constellation-triad');
      setCrestClicks(0);
    }
  };

  return (
    <header className="fixed top-4 left-4 right-4 z-40 pointer-events-none flex items-center justify-between gap-2">
      <div className="pointer-events-auto flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCrestTap}
          aria-label="Cinemaverse Observatory Crest"
          title="Cinemaverse Observatory"
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full cv-glass-strong border border-[#D4AF37]/40 text-[#D4AF37] cursor-pointer"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="relative">
          <button
            type="button"
            aria-expanded={open}
            aria-haspopup="listbox"
            onClick={() => setOpen((v) => !v)}
            className="min-h-[44px] px-3.5 sm:px-4 inline-flex items-center gap-2 rounded-full cv-glass-strong border border-white/15 hover:border-[var(--cv-u-accent)] text-sm text-[#F3F4FF] cursor-pointer"
          >
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: activeTheme?.accent ?? '#2D6BFF' }}
              aria-hidden="true"
            />
            <span className="font-medium truncate max-w-[130px] sm:max-w-xs">
              {activeBundle ? activeBundle.franchise.name : 'All Universes'}
            </span>
            <ChevronDown
              className={cn('w-4 h-4 text-[#9EA3C7] transition-transform', open && 'rotate-180')}
              aria-hidden="true"
            />
          </button>

          {open && (
            <div
              role="listbox"
              aria-label="Switch active universe"
              className="mt-2 w-72 max-h-[65dvh] overflow-y-auto rounded-2xl cv-glass-strong border border-white/15 p-2 shadow-2xl"
            >
              <button
                type="button"
                role="option"
                aria-selected={activeSlug === null}
                onClick={() => {
                  setActiveSlug(null);
                  setOpen(false);
                  navigateWithTransition('/', { kind: 'dissolve', label: 'Multiverse Hub' });
                }}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-sm hover:bg-white/10 text-[#F3F4FF] cursor-pointer"
              >
                <Globe2 className="w-4 h-4 text-[#2D6BFF]" aria-hidden="true" />
                <span>All Universes (Hub)</span>
              </button>
              <div className="cv-hairline-gold my-1.5" aria-hidden="true" />
              {franchises.map((f) => (
                <button
                  key={f.slug}
                  type="button"
                  role="option"
                  aria-selected={activeSlug === f.slug}
                  onClick={() => {
                    setActiveSlug(f.slug);
                    setOpen(false);
                    navigateWithTransition(`/universes/${f.slug}`, {
                      kind: f.slug === 'mcu' ? 'rift' : 'portal',
                      label: f.name,
                      accent: f.theme.accent,
                    });
                  }}
                  className={cn(
                    'w-full min-h-[42px] px-3 py-2 rounded-xl flex items-center gap-2.5 text-left text-sm hover:bg-white/10 cursor-pointer',
                    activeSlug === f.slug ? 'bg-white/10 text-[#F3F4FF]' : 'text-[#9EA3C7]'
                  )}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: f.theme.accent }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{f.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Global Command Palette Trigger (Ctrl/Cmd + K) */}
        <button
          type="button"
          onClick={() => setCommandPaletteOpen(true)}
          className="min-h-[44px] px-3.5 inline-flex items-center gap-2 rounded-full cv-glass-strong border border-white/15 hover:border-[#D4AF37]/60 text-xs font-mono text-[#F3F4FF] cursor-pointer"
        >
          <Search className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
          <span className="hidden sm:inline">Search</span>
          <span className="sr-only sm:hidden">Search Archive</span>
          <kbd className="hidden md:inline px-1.5 py-0.5 rounded bg-white/10 text-[10px] text-[#9EA3C7]">
            Ctrl+K
          </kbd>
        </button>

        {/* Active Branch Filter Indicator */}
        {activeBranchId && (
          <button
            type="button"
            onClick={() => setActiveBranchId(null)}
            className="min-h-[38px] px-3 inline-flex items-center gap-1.5 rounded-full bg-[#8B4DFF]/25 border border-[#8B4DFF] text-xs font-mono text-[#F3F4FF] cursor-pointer"
            title="Clear active multiverse branch filter"
          >
            <span>Branch: {activeBranchId}</span>
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="pointer-events-auto hidden md:flex items-center gap-2">
        {spoilerShield !== 'none' && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 px-3 py-1.5 text-[11px] font-mono text-[#D4AF37]">
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Spoiler Shield: {spoilerShield}</span>
          </span>
        )}

        {isMockMode && (
          <div
            className="inline-flex items-center gap-1.5 rounded-full cv-glass px-3 py-1.5 text-[11px] font-mono text-[#9EA3C7] border border-white/10"
            title="TMDB_API_KEY not set; using verified Wikipedia/curated snapshot"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" aria-hidden="true" />
            <span>Snapshot Mode</span>
          </div>
        )}
      </div>
    </header>
  );
}
