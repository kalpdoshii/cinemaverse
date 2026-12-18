'use client';

import React, { useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowRight, Clapperboard, GitBranch, Sparkles, Trophy, Users } from 'lucide-react';
import type { Character, Franchise, Scene, TimelineEvent } from '@/data/schema';
import type { TmdbResponse } from '@/lib/api/types';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { useCinemaverseTransition } from '@/components/layout/TransitionProvider';
import { CanvasRoot } from '@/components/three/CanvasRoot';
import { ParticleField } from '@/components/three/ParticleField';
import { CameraRig } from '@/components/three/CameraRig';
import { Portal } from '@/components/three/Portal';

const UniverseHeroCanvas = dynamic(
  () =>
    Promise.resolve(function HeroCanvas({ franchise }: { franchise: Franchise }) {
      const fallback2D = (
        <div
          className="w-full h-full flex items-center justify-center"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${franchise.theme.accent}33, ${franchise.theme.fog} 70%, #030308 100%)`,
          }}
        >
          <div
            className="w-44 h-44 rounded-full border-2 animate-pulse"
            style={{
              borderColor: franchise.theme.accent,
              boxShadow: `0 0 80px -10px ${franchise.theme.accent}`,
            }}
          />
        </div>
      );

      return (
        <CanvasRoot
          ariaLabel={`${franchise.name} ambient portal backdrop`}
          fallback={fallback2D}
          cameraPosition={[0, 0, 7.5]}
          fov={45}
        >
          <color attach="background" args={['#030308']} />
          <fog attach="fog" args={[franchise.theme.fog, 5, 22]} />
          <ambientLight intensity={0.5} />
          <pointLight position={[2, 3, 5]} intensity={2} color={franchise.theme.accent} />
          <CameraRig basePosition={[0, 0, 7.5]} lookAt={[0, 0, 0]} parallaxStrength={0.35} />
          <ParticleField
            color={franchise.theme.particle}
            accent={franchise.theme.accent}
            spread={18}
          />
          <Portal
            franchise={franchise}
            position={[0, 0, 0]}
            selected
            onFocusUniverse={() => {}}
            onEnterUniverse={() => {}}
          />
        </CanvasRoot>
      );
    }),
  { ssr: false }
);

export function UniverseDetailClient({
  franchise,
  characters,
  events,
  scenes,
  mediaResponse,
}: {
  franchise: Franchise;
  characters: Character[];
  events: TimelineEvent[];
  scenes: Scene[];
  mediaResponse: TmdbResponse;
}) {
  const setActiveFranchiseSlug = useCinemaverseStore((s) => s.setActiveFranchiseSlug);
  const recordUniverseVisit = useCinemaverseStore((s) => s.recordUniverseVisit);
  const unlockAchievement = useCinemaverseStore((s) => s.unlockAchievement);
  const visitedCount = useCinemaverseStore((s) => s.progress.visitedUniverses.length);
  const { navigateWithTransition } = useCinemaverseTransition();

  useEffect(() => {
    setActiveFranchiseSlug(franchise.slug);
    recordUniverseVisit(franchise.slug);
    unlockAchievement('ach-first-portal');
  }, [franchise.slug, recordUniverseVisit, setActiveFranchiseSlug, unlockAchievement]);

  useEffect(() => {
    if (visitedCount >= 3) {
      unlockAchievement('ach-multiverse-wanderer');
    }
  }, [visitedCount, unlockAchievement]);

  return (
    <div
      className="pb-16"
      style={{
        ['--cv-u-accent' as string]: franchise.theme.accent,
        ['--cv-u-fog' as string]: franchise.theme.fog,
      }}
    >
      {/* Hero */}
      <section className="relative min-h-[62dvh] flex items-end overflow-hidden pt-24 pb-12">
        <div className="absolute inset-0">
          <UniverseHeroCanvas franchise={franchise} />
        </div>
        <div aria-hidden="true" className="absolute inset-0 cv-scrim" />

        <div className="relative z-10 mx-auto max-w-7xl w-full px-5 sm:px-8">
          <p
            className="font-mono text-xs uppercase tracking-[0.3em]"
            style={{ color: franchise.theme.accent }}
          >
            {franchise.eraLabel} · {franchise.theme.lightTemp}K Light Temp
          </p>
          <h1 className="mt-2 font-display text-[clamp(2.2rem,5vw,4rem)] text-[#F3F4FF] leading-tight">
            {franchise.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base sm:text-lg text-[#9EA3C7]">
            {franchise.overview}
          </p>

          {/* Direct Module Shortcuts filtered to this Universe */}
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={`/characters?universe=${franchise.slug}`}
              className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-full cv-glass-strong border border-white/15 hover:border-[#D4AF37]/60 text-sm text-[#F3F4FF]"
            >
              <Users className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>Characters</span>
            </Link>
            <Link
              href={`/timeline?universe=${franchise.slug}`}
              className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-full cv-glass-strong border border-white/15 hover:border-[#D4AF37]/60 text-sm text-[#F3F4FF]"
            >
              <GitBranch className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>Timeline</span>
            </Link>
            {scenes[0] && (
              <Link
                href={`/scenes/${scenes[0].slug}`}
                className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-full cv-glass-strong border border-white/15 hover:border-[#D4AF37]/60 text-sm text-[#F3F4FF]"
              >
                <Clapperboard className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>Inside the Scene</span>
              </Link>
            )}
            <Link
              href={`/what-if?universe=${franchise.slug}`}
              className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-full cv-glass-strong border border-white/15 hover:border-[#D4AF37]/60 text-sm text-[#F3F4FF]"
            >
              <Sparkles className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>What-If Branch</span>
            </Link>
            <Link
              href={`/arena?universe=${franchise.slug}`}
              className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-full cv-btn-accent text-sm font-medium"
            >
              <Trophy className="w-4 h-4" aria-hidden="true" />
              <span>Universe Challenge</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 sm:px-8 mt-12 space-y-14">
        {/* Featured Characters */}
        <section aria-labelledby="u-chars-heading">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 id="u-chars-heading" className="font-display text-2xl text-[#F3F4FF]">
              Featured Figures
            </h2>
            <Link
              href={`/characters?universe=${franchise.slug}`}
              className="text-sm text-[#D4AF37] hover:underline inline-flex items-center gap-1"
            >
              <span>Constellation View</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {characters.map((c) => (
              <GlassPanel key={c.slug} className="p-6 flex flex-col justify-between">
                <div>
                  <span className="font-mono text-xs uppercase tracking-wider text-[#D4AF37]">
                    {c.abilityType} · {c.era}
                  </span>
                  <h3 className="mt-2 font-display text-xl text-[#F3F4FF]">{c.name}</h3>
                  <p className="mt-2 text-sm text-[#9EA3C7]">{c.summary}</p>
                </div>
                <Link
                  href={`/characters/${c.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateWithTransition(`/characters/${c.slug}`, {
                      kind: 'dissolve',
                      label: c.name,
                      accent: franchise.theme.accent,
                    });
                  }}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[#F3F4FF] hover:text-[#D4AF37]"
                >
                  <span>Inspect Dossier</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </GlassPanel>
            ))}
          </div>
        </section>

        {/* Key Timeline Events */}
        <section aria-labelledby="u-events-heading">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 id="u-events-heading" className="font-display text-2xl text-[#F3F4FF]">
              Key Chronology Nodes
            </h2>
            <Link
              href={`/timeline?universe=${franchise.slug}`}
              className="text-sm text-[#D4AF37] hover:underline inline-flex items-center gap-1"
            >
              <span>Full Multiverse Timeline</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="space-y-4">
            {events.map((ev) => (
              <GlassPanel key={ev.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                    <span className="text-[#D4AF37]">{ev.inUniverseDate}</span>
                    {ev.releaseRef && (
                      <span className="text-[#9EA3C7]">· Release: {ev.releaseRef}</span>
                    )}
                    <span className="px-2 py-0.5 rounded-full bg-white/10 uppercase text-[#F3F4FF]">
                      {ev.kind}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-lg text-[#F3F4FF]">{ev.title}</h3>
                  <p className="mt-1 text-sm text-[#9EA3C7]">{ev.summary}</p>
                </div>
              </GlassPanel>
            ))}
          </div>
        </section>

        {/* TMDB / Mock Media Catalog with ErrorBoundary & Attribution */}
        <section aria-labelledby="u-media-heading">
          <h2 id="u-media-heading" className="font-display text-2xl text-[#F3F4FF] mb-4">
            Screen Releases & Catalog Reference
          </h2>
          <ErrorBoundary fallbackTitle="Media Catalog Unavailable">
            {mediaResponse.ok ? (
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  {mediaResponse.data.map((m) => (
                    <GlassPanel key={m.id} className="p-5">
                      <span className="font-mono text-xs uppercase text-[#D4AF37]">
                        {m.kind} · {m.releaseDate}
                      </span>
                      <h3 className="mt-1.5 font-display text-lg text-[#F3F4FF]">{m.title}</h3>
                      <p className="mt-2 text-sm text-[#9EA3C7]">{m.overview}</p>
                    </GlassPanel>
                  ))}
                </div>
                <p className="text-xs font-mono text-[#9EA3C7]">{mediaResponse.attribution}</p>
              </div>
            ) : (
              <GlassPanel className="p-5 text-sm text-[#9EA3C7]">
                Catalog temporarily unavailable ({mediaResponse.error}). Local franchise data remains active.
              </GlassPanel>
            )}
          </ErrorBoundary>
        </section>
      </div>
    </div>
  );
}
