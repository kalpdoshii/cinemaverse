'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  ArrowRight,
  Compass,
  Users,
  GitBranch,
  Clapperboard,
  Sparkles,
  Trophy,
  KeyRound,
  Eye,
  ListChecks,
  Gem,
  Layers,
  Grid3X3,
} from 'lucide-react';
import type { Franchise } from '@/data/schema';
import { Button } from '@/components/ui/Button';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { IntroSequence } from './IntroSequence';
import { HubFallback2D } from './HubFallback2D';
import { useCinemaverseTransition } from '@/components/layout/TransitionProvider';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { useMotionPreferences } from '@/lib/a11y/MotionProvider';
import { ensureGsapRegistered, gsap } from '@/lib/motion/gsap';

const HubConstellationCanvas = dynamic(
  () => import('./HubConstellationCanvas').then((m) => m.HubConstellationCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-[#030308] text-xs font-mono text-[#9EA3C7]">
        Calibrating Constellation Optics…
      </div>
    ),
  }
);

export interface FranchiseWithCounts {
  franchise: Franchise;
  characterCount: number;
  eventCount: number;
  challengeCount: number;
  titleCount?: number;
  branchCount?: number;
}

const EXPERIENCE_VIGNETTES = [
  {
    id: 'universes',
    href: '/universes',
    numeral: '01',
    title: 'Universe Explorer',
    eyebrow: 'Dimensional Portals & Slates',
    summary:
      'Step into nine themed realms—including the complete 113-title Marvel catalog spanning theatrical phases, Disney+ series, animation, and multiverse canons.',
    accent: '#2D6BFF',
    icon: Compass,
  },
  {
    id: 'characters',
    href: '/characters',
    numeral: '02',
    title: 'Character Constellation v2',
    eyebrow: 'WebGL Instanced Graph & Pathfinding',
    summary:
      'Orbit 490+ Marvel characters clustered by team, run instant six-degrees pathfinding between any two figures, and inspect Variant & Actor dossiers.',
    accent: '#8B4DFF',
    icon: Users,
  },
  {
    id: 'timeline',
    href: '/timeline',
    numeral: '03',
    title: 'Multiverse Map & Timeline',
    eyebrow: '214 Events · 8 Branches',
    summary:
      'Switch between the Sacred Timeline and branched Nexus/TVA realities. Selecting any branch filters events, characters, and titles across the entire app.',
    accent: '#38BDF8',
    icon: GitBranch,
  },
  {
    id: 'watch-order',
    href: '/watch-order',
    numeral: '04',
    title: 'Watch-Order Engine',
    eyebrow: 'Release · Chronological · Character · MVO',
    summary:
      'Build custom viewing checklists—from complete release order to “Everything about Loki” or Minimum Viable Saga—with persistent progress.',
    accent: '#10B981',
    icon: ListChecks,
  },
  {
    id: 'stones',
    href: '/stones',
    numeral: '05',
    title: 'Infinity Stones & Matrix',
    eyebrow: 'Artifact Custody & Crossover Grid',
    summary:
      'Trace all six Infinity Stones across wielders and films, then pivot to the Character × Title Appearance Matrix or Phase & Saga Explorer.',
    accent: '#D4AF37',
    icon: Gem,
  },
  {
    id: 'scenes',
    href: '/scenes',
    numeral: '06',
    title: 'Inside the Scene',
    eyebrow: 'Spatial Lore Dioramas',
    summary:
      'Orbit architectural environments with camera rails, inspect hidden artifacts, and unlock trivia paired with full list-view accessibility.',
    accent: '#F59E0B',
    icon: Clapperboard,
  },
  {
    id: 'whatif',
    href: '/what-if',
    numeral: '07',
    title: 'What-If Machine v2',
    eyebrow: 'Constrained Branch Synthesis',
    summary:
      'Bend real dataset divergence points and visualize your Fan Fiction / Hypothetical branch linked directly to Multiverse Map tracks.',
    accent: '#EC4899',
    icon: Sparkles,
  },
  {
    id: 'arena',
    href: '/arena',
    numeral: '08',
    title: 'Arena & Secrets Ledger',
    eyebrow: 'Dynamic Trials & 25+ Secrets',
    summary:
      'Test recall on dataset-generated trials and hunt 25 hidden secrets—from the Infinity Stones vault to the concealed TVA Chamber.',
    accent: '#2D6BFF',
    icon: Trophy,
  },
];

export function HomeExperience({ items }: { items: FranchiseWithCounts[] }) {
  const { reducedMotion } = useMotionPreferences();
  const { navigateWithTransition } = useCinemaverseTransition();
  const setActiveFranchiseSlug = useCinemaverseStore((s) => s.setActiveFranchiseSlug);
  const setCommandPaletteOpen = useCinemaverseStore((s) => s.setCommandPaletteOpen);

  const [showIntro, setShowIntro] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState(items[0]?.franchise.slug ?? 'mcu');
  const [view2D, setView2D] = useState(false);
  const vignettesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const seen = sessionStorage.getItem('cinemaverse.intro.v1');
        if (!seen) setShowIntro(true);
      } catch {
        setShowIntro(false);
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (reducedMotion || !vignettesRef.current) return;
    ensureGsapRegistered();
    const ctx = gsap.context(() => {
      const rows = gsap.utils.toArray<HTMLElement>('.cv-vignette-row');
      rows.forEach((row) => {
        gsap.from(row, {
          opacity: 0,
          y: 36,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: row,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, vignettesRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const franchises = items.map((i) => i.franchise);
  const activeItem = items.find((i) => i.franchise.slug === selectedSlug) ?? items[0];

  const handleFocusUniverse = (franchise: Franchise) => {
    setSelectedSlug(franchise.slug);
  };

  const handleEnterUniverse = (franchise: Franchise) => {
    setActiveFranchiseSlug(franchise.slug);
    navigateWithTransition(`/universes/${franchise.slug}`, {
      kind: franchise.slug === 'mcu' ? 'rift' : 'portal',
      label: franchise.name,
      accent: franchise.theme.accent,
    });
  };

  const fallbackElement = (
    <HubFallback2D
      franchises={franchises}
      selectedSlug={selectedSlug}
      onFocusUniverse={handleFocusUniverse}
      onEnterUniverse={handleEnterUniverse}
    />
  );

  return (
    <>
      <IntroSequence open={showIntro} onComplete={() => setShowIntro(false)} />

      {/* HERO: Living Constellation Hub */}
      <section
        aria-label="Multiverse Constellation Hub"
        className="relative min-h-[100dvh] md:h-[100dvh] md:min-h-[620px] w-full overflow-hidden flex flex-col justify-between"
      >
        <div className="absolute inset-0">
          {view2D ? (
            fallbackElement
          ) : (
            <HubConstellationCanvas
              franchises={franchises}
              selectedSlug={selectedSlug}
              onFocusUniverse={handleFocusUniverse}
              onEnterUniverse={handleEnterUniverse}
              fallback={fallbackElement}
            />
          )}
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-72 cv-scrim"
        />

        <div className="relative z-20 pt-20 px-4 sm:px-8 flex justify-end items-center gap-2 pointer-events-none">
          <button
            type="button"
            onClick={() => setView2D((v) => !v)}
            className="pointer-events-auto min-h-[40px] px-3.5 inline-flex items-center gap-2 rounded-full cv-glass-strong text-xs font-mono text-[#F3F4FF] border border-white/15 hover:border-[#D4AF37]/60 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
            <span>{view2D ? '3D Constellation' : 'Accessible 2D View'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowIntro(true)}
            className="pointer-events-auto min-h-[40px] px-3.5 inline-flex items-center rounded-full cv-glass text-xs font-mono text-[#9EA3C7] hover:text-[#F3F4FF] border border-white/10 cursor-pointer"
          >
            Replay Intro
          </button>
        </div>

        <div className="relative z-20 mt-auto pt-8 px-4 sm:px-8 pb-24 md:pb-10 pointer-events-none">
          <div className="mx-auto w-full max-w-7xl flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            {activeItem && (
              <GlassPanel strong goldTop className="pointer-events-auto p-5 sm:p-6 max-w-xl">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: activeItem.franchise.theme.accent }}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#D4AF37]">
                    Active Portal · {activeItem.franchise.eraLabel}
                  </span>
                </div>

                <h1 className="mt-2 font-display text-[clamp(1.65rem,3.4vw,2.65rem)] font-bold text-[#F3F4FF] leading-tight">
                  {activeItem.franchise.name}
                </h1>
                <p className="mt-2 text-sm sm:text-base text-[#9EA3C7]">
                  {activeItem.franchise.tagline}
                </p>

                <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-xs font-mono text-[#F3F4FF]/90">
                  {activeItem.titleCount !== undefined && (
                    <>
                      <span className="text-[#D4AF37]">{activeItem.titleCount} Titles</span>
                      <span>·</span>
                    </>
                  )}
                  <span>{activeItem.characterCount} Characters</span>
                  <span>·</span>
                  <span>{activeItem.eventCount} Events</span>
                  <span>·</span>
                  <span>{activeItem.branchCount ?? 1} Branches</span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Button onClick={() => handleEnterUniverse(activeItem.franchise)}>
                    <span>Enter Universe</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Button>
                  <button
                    type="button"
                    onClick={() => setCommandPaletteOpen(true)}
                    className="min-h-[44px] px-4 inline-flex items-center rounded-full cv-glass text-sm text-[#F3F4FF] hover:border-[#D4AF37]/60 cursor-pointer"
                  >
                    Search Archive (Ctrl+K)
                  </button>
                </div>
              </GlassPanel>
            )}

            <nav
              aria-label="Universe Portal Selector"
              className="pointer-events-auto flex flex-nowrap sm:flex-wrap overflow-x-auto sm:overflow-visible gap-1.5 max-w-full lg:max-w-xl lg:justify-end pb-1"
            >
              {items.map(({ franchise }) => {
                const selected = franchise.slug === selectedSlug;
                return (
                  <button
                    key={franchise.slug}
                    type="button"
                    aria-pressed={selected}
                    onFocus={() => handleFocusUniverse(franchise)}
                    onMouseEnter={() => handleFocusUniverse(franchise)}
                    onClick={() => handleFocusUniverse(franchise)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                      selected
                        ? 'cv-btn-accent'
                        : 'cv-glass text-[#9EA3C7] border-white/10 hover:text-[#F3F4FF]'
                    }`}
                  >
                    {franchise.name}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </section>

      {/* EDITORIAL QUICK STRIP FOR NEW MARVEL INSTRUMENTS */}
      <section aria-label="Observatory Instruments" className="mx-auto max-w-7xl px-5 sm:px-8 pt-16">
        <div className="flex flex-wrap gap-3">
          {[
            { href: '/watch-order', label: 'Watch-Order Engine', icon: ListChecks },
            { href: '/stones', label: 'Infinity Stones Tracker', icon: Gem },
            { href: '/phases', label: 'Phase & Saga Explorer', icon: Layers },
            { href: '/matrix', label: 'Appearance Matrix', icon: Grid3X3 },
            { href: '/variants', label: 'Variant Explorer', icon: Sparkles },
            { href: '/post-credits', label: 'Post-Credit Vault', icon: KeyRound },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-full cv-glass border border-white/15 hover:border-[#D4AF37]/60 text-xs font-mono text-[#F3F4FF]"
              >
                <Icon className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                <span>{tool.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ASYMMETRIC EDITORIAL VIGNETTES */}
      <section
        ref={vignettesRef}
        aria-label="Observatory Chambers"
        className="mx-auto max-w-6xl px-5 sm:px-8 pt-16 pb-12"
      >
        <div className="max-w-2xl mb-16">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
            Beyond the Screen · Edition II
          </p>
          <h2 className="mt-3 font-display text-[clamp(1.85rem,4.2vw,3.2rem)] text-[#F3F4FF] leading-tight">
            Eight Chambers of Interconnected Myth
          </h2>
          <p className="mt-4 text-base text-[#9EA3C7]">
            Navigate 490+ characters, 214 timeline events, 113 Marvel titles, and 8 multiverse branches through purpose-built spatial instruments.
          </p>
        </div>

        <div className="space-y-14">
          {EXPERIENCE_VIGNETTES.map((v, idx) => {
            const Icon = v.icon;
            const isRight = idx % 2 === 1;
            return (
              <article
                key={v.id}
                className={`cv-vignette-row flex flex-col ${
                  isRight ? 'md:flex-row-reverse' : 'md:flex-row'
                } items-stretch gap-8`}
              >
                <div className="md:w-44 shrink-0 flex flex-col justify-between border-l-2 border-[#D4AF37]/40 pl-5 py-2">
                  <span className="font-display text-6xl font-bold text-[#F3F4FF]/15 select-none leading-none">
                    {v.numeral}
                  </span>
                  <div className="mt-4 flex items-center gap-2">
                    <Icon className="w-5 h-5" style={{ color: v.accent }} aria-hidden="true" />
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#9EA3C7]">
                      {v.eyebrow}
                    </span>
                  </div>
                </div>

                <GlassPanel
                  strong
                  className="flex-1 p-7 sm:p-9 flex flex-col justify-between border border-white/10 hover:border-[#D4AF37]/45 transition-colors"
                >
                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl text-[#F3F4FF]">
                      {v.title}
                    </h3>
                    <p className="mt-3 text-base text-[#9EA3C7] max-w-2xl">{v.summary}</p>
                  </div>

                  <div className="mt-7 flex items-center justify-between">
                    <Link
                      href={v.href}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateWithTransition(v.href, {
                          kind: v.id === 'stones' || v.id === 'whatif' ? 'rift' : 'wipe',
                          label: v.title,
                          accent: v.accent,
                        });
                      }}
                      className="min-h-[44px] px-5 inline-flex items-center gap-2 rounded-full cv-btn-accent text-sm font-medium"
                    >
                      <span>Enter {v.title}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </GlassPanel>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
