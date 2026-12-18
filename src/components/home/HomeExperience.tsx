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
}

const EXPERIENCE_VIGNETTES = [
  {
    id: 'universes',
    href: '/universes',
    title: 'Universe Explorer',
    eyebrow: '01 · Dimensional Portals',
    summary:
      'Step into nine themed realms—each powered by its own shader geometry, atmospheric fog, and curated catalog.',
    accent: '#2D6BFF',
    icon: Compass,
    align: 'left' as const,
  },
  {
    id: 'characters',
    href: '/characters',
    title: 'Character Archive',
    eyebrow: '02 · Relationship Constellation',
    summary:
      'Navigate a live force-directed constellation of allies, rivals, and mentors—then compare abilities side by side.',
    accent: '#8B4DFF',
    icon: Users,
    align: 'right' as const,
  },
  {
    id: 'timeline',
    href: '/timeline',
    title: 'Multiverse Timeline',
    eyebrow: '03 · Parallel Tracks & Crossovers',
    summary:
      'Scrub horizontally across branching realities, isolating in-universe chronology from release history.',
    accent: '#38BDF8',
    icon: GitBranch,
    align: 'left' as const,
  },
  {
    id: 'scenes',
    href: '/scenes',
    title: 'Inside the Scene',
    eyebrow: '04 · Spatial Lore Dioramas',
    summary:
      'Orbit rain-lit rooftops, candlelit halls, and Victorian studies to uncover artifacts, trivia, and hidden relics.',
    accent: '#F59E0B',
    icon: Clapperboard,
    align: 'right' as const,
  },
  {
    id: 'whatif',
    href: '/what-if',
    title: 'What-If Machine',
    eyebrow: '05 · Speculative Branch Engine',
    summary:
      'Alter a single turning point and watch a clearly labeled Fan Fiction / Hypothetical branch unfold in cinematic beats.',
    accent: '#10B981',
    icon: Sparkles,
    align: 'left' as const,
  },
  {
    id: 'arena',
    href: '/arena',
    title: 'Fan Challenge Arena',
    eyebrow: '06 · Five-Mode Trials',
    summary:
      'Test recall across Clues, Silhouettes, Paraphrased Dialogue, Timeline Ordering, and Lore Quizzes with streak multipliers.',
    accent: '#D4AF37',
    icon: Trophy,
    align: 'right' as const,
  },
  {
    id: 'secrets',
    href: '/secrets',
    title: 'Secrets Ledger',
    eyebrow: '07 · Hidden Observatory',
    summary:
      'Fifteen elusive discoveries tucked inside keystrokes, scene artifacts, orbital gestures, and nocturnal visits.',
    accent: '#EC4899',
    icon: KeyRound,
    align: 'left' as const,
  },
];

export function HomeExperience({ items }: { items: FranchiseWithCounts[] }) {
  const { reducedMotion } = useMotionPreferences();
  const { navigateWithTransition } = useCinemaverseTransition();
  const setActiveFranchiseSlug = useCinemaverseStore((s) => s.setActiveFranchiseSlug);

  const [showIntro, setShowIntro] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState(items[0]?.franchise.slug ?? 'mcu');
  const [view2D, setView2D] = useState(false);
  const vignettesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const seen = sessionStorage.getItem('cinemaverse.intro.v1');
        if (!seen) {
          setShowIntro(true);
        }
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
      const cards = gsap.utils.toArray<HTMLElement>('.cv-vignette-row');
      cards.forEach((card) => {
        gsap.from(card, {
          opacity: 0,
          y: 36,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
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
      kind: 'portal',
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

      {/* HERO: Persistent 3D Constellation Hub */}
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

        {/* Contrast Scrim for HUD legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-72 cv-scrim"
        />

        {/* Top-Right Observatory View Controls */}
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

        {/* Bottom HUD Overlay: Active Universe Details + Keyboard Portal Selector */}
        <div className="relative z-20 mt-auto pt-8 px-4 sm:px-8 pb-24 md:pb-10 pointer-events-none">
          <div className="mx-auto w-full max-w-7xl flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            {activeItem && (
              <GlassPanel
                strong
                goldTop
                className="pointer-events-auto p-5 sm:p-6 max-w-xl"
              >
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

                <div className="mt-4 flex flex-wrap gap-4 text-xs font-mono text-[#F3F4FF]/90">
                  <span>{activeItem.characterCount} Characters</span>
                  <span>·</span>
                  <span>{activeItem.eventCount} Timeline Events</span>
                  <span>·</span>
                  <span>{activeItem.challengeCount} Arena Trials</span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Button onClick={() => handleEnterUniverse(activeItem.franchise)}>
                    <span>Enter Universe</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Button>
                  <Link
                    href="/universes"
                    className="min-h-[44px] px-4 inline-flex items-center rounded-full cv-glass text-sm text-[#F3F4FF] hover:border-[#D4AF37]/60"
                  >
                    Portal Gallery
                  </Link>
                </div>
              </GlassPanel>
            )}

            {/* Keyboard-accessible Universe Selector Pills */}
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

      {/* BELOW THE FOLD: Scroll-Driven Vignettes of the Seven Experiences */}
      <section
        ref={vignettesRef}
        aria-label="The Seven Experiences"
        className="mx-auto max-w-6xl px-5 sm:px-8 pt-24 pb-12"
      >
        <div className="max-w-2xl mb-16">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
            Beyond the Screen
          </p>
          <h2 className="mt-3 font-display text-[clamp(1.8rem,4vw,3rem)] text-[#F3F4FF] leading-tight">
            Seven Chambers of the Observatory
          </h2>
          <p className="mt-4 text-base text-[#9EA3C7]">
            Every module inside CINEMAVERSE reveals a different lens on interconnected storytelling—from spatial 3D dioramas to speculative timelines.
          </p>
        </div>

        <div className="space-y-12">
          {EXPERIENCE_VIGNETTES.map((v) => {
            const Icon = v.icon;
            const isRight = v.align === 'right';
            return (
              <div
                key={v.id}
                className={`cv-vignette-row flex flex-col ${
                  isRight ? 'md:flex-row-reverse' : 'md:flex-row'
                } items-stretch gap-6`}
              >
                <GlassPanel
                  strong
                  className="flex-1 p-7 sm:p-9 flex flex-col justify-between border border-white/10 hover:border-[#D4AF37]/45 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#D4AF37]">
                        {v.eyebrow}
                      </span>
                      <span
                        className="w-9 h-9 rounded-full inline-flex items-center justify-center border border-white/15"
                        style={{ backgroundColor: `${v.accent}22`, color: v.accent }}
                        aria-hidden="true"
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-2xl sm:text-3xl text-[#F3F4FF]">
                      {v.title}
                    </h3>
                    <p className="mt-3 text-base text-[#9EA3C7] max-w-xl">{v.summary}</p>
                  </div>

                  <div className="mt-7 flex items-center justify-between">
                    <Link
                      href={v.href}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateWithTransition(v.href, {
                          kind: 'wipe',
                          label: v.title,
                          accent: v.accent,
                        });
                      }}
                      className="min-h-[44px] px-5 inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-medium text-[#F3F4FF] transition-colors"
                    >
                      <span>Open {v.title}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </GlassPanel>

                {/* Distinct Asymmetric Atmospheric Accent Plate */}
                <div
                  aria-hidden="true"
                  className="hidden md:flex md:w-64 rounded-2xl border border-white/10 items-center justify-center relative overflow-hidden"
                  style={{
                    background: `radial-gradient(circle at 50% 45%, ${v.accent}33, rgba(10,11,30,0.85) 70%)`,
                  }}
                >
                  <div
                    className="w-28 h-28 rounded-full border border-white/15 flex items-center justify-center"
                    style={{ boxShadow: `0 0 50px -10px ${v.accent}` }}
                  >
                    <Icon className="w-10 h-10" style={{ color: v.accent }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
