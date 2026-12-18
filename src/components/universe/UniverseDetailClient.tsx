'use client';

import React, { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  Clapperboard,
  GitBranch,
  ListChecks,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import type { Character, Franchise, Scene, TimelineEvent, Title } from '@/data/schema';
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
          <ParticleField color={franchise.theme.particle} accent={franchise.theme.accent} spread={18} />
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
  extendedTitles = [],
}: {
  franchise: Franchise;
  characters: Character[];
  events: TimelineEvent[];
  scenes: Scene[];
  mediaResponse: TmdbResponse;
  extendedTitles?: Title[];
}) {
  const setActiveFranchiseSlug = useCinemaverseStore((s) => s.setActiveFranchiseSlug);
  const recordUniverseVisit = useCinemaverseStore((s) => s.recordUniverseVisit);
  const unlockAchievement = useCinemaverseStore((s) => s.unlockAchievement);
  const visitedCount = useCinemaverseStore((s) => s.progress.visitedUniverses.length);
  const watchedTitleIds = useCinemaverseStore((s) => s.watchedTitleIds);
  const toggleWatchedTitle = useCinemaverseStore((s) => s.toggleWatchedTitle);
  const { navigateWithTransition } = useCinemaverseTransition();

  const [kindFilter, setKindFilter] = useState('all');
  const [canonFilter, setCanonFilter] = useState('all');
  const [phaseFilter, setPhaseFilter] = useState('all');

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

  const filteredTitles = useMemo(() => {
    return extendedTitles.filter((t) => {
      if (kindFilter !== 'all' && t.kind !== kindFilter) return false;
      if (canonFilter !== 'all' && t.canonStatus !== canonFilter) return false;
      if (phaseFilter !== 'all' && String(t.phase ?? 'other') !== phaseFilter) return false;
      return true;
    });
  }, [canonFilter, extendedTitles, kindFilter, phaseFilter]);

  const featuredChars = characters.slice(0, 6);
  const featuredEvents = events.slice(0, 6);

  return (
    <div
      className="pb-16"
      style={{
        ['--cv-u-accent' as string]: franchise.theme.accent,
        ['--cv-u-fog' as string]: franchise.theme.fog,
      }}
    >
      {/* Hero */}
      <section className="relative min-h-[64dvh] flex items-end overflow-hidden pt-24 pb-12">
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
          <h1 className="mt-2 font-display text-[clamp(2.2rem,5vw,4.2rem)] text-[#F3F4FF] leading-tight">
            {franchise.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base sm:text-lg text-[#9EA3C7]">{franchise.overview}</p>

          <div className="mt-4 flex flex-wrap gap-3 text-xs font-mono text-[#D4AF37]">
            {extendedTitles.length > 0 && <span>{extendedTitles.length} Indexed Titles</span>}
            <span>· {characters.length} Characters</span>
            <span>· {events.length} Chronology Events</span>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={`/characters?universe=${franchise.slug}`}
              className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-full cv-glass-strong border border-white/15 hover:border-[#D4AF37]/60 text-sm text-[#F3F4FF]"
            >
              <Users className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>Constellation</span>
            </Link>
            <Link
              href={`/timeline?universe=${franchise.slug}`}
              className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-full cv-glass-strong border border-white/15 hover:border-[#D4AF37]/60 text-sm text-[#F3F4FF]"
            >
              <GitBranch className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>Multiverse Map</span>
            </Link>
            {franchise.slug === 'mcu' && (
              <Link
                href="/watch-order"
                className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-full cv-glass-strong border border-white/15 hover:border-[#D4AF37]/60 text-sm text-[#F3F4FF]"
              >
                <ListChecks className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>Watch-Order</span>
              </Link>
            )}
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
              <span>What-If</span>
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

      <div className="mx-auto max-w-7xl px-5 sm:px-8 mt-12 space-y-16">
        {/* Complete Marvel Slate Explorer (when extendedTitles present) */}
        {extendedTitles.length > 0 && (
          <section aria-labelledby="u-slate-heading" className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#D4AF37]">
                  Verified Release Slate · {filteredTitles.length} of {extendedTitles.length} Titles
                </p>
                <h2 id="u-slate-heading" className="mt-1 font-display text-3xl text-[#F3F4FF]">
                  Complete Film, Series, Animation & Multiverse Catalog
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                <select
                  aria-label="Filter catalog by medium"
                  value={kindFilter}
                  onChange={(e) => setKindFilter(e.target.value)}
                  className="min-h-[40px] px-3 rounded-xl bg-[#0A0B1E]/90 border border-white/15 text-xs text-[#F3F4FF]"
                >
                  <option value="all">All Media</option>
                  <option value="film">Films</option>
                  <option value="series">Live-Action Series</option>
                  <option value="animated">Animated</option>
                  <option value="special">Special Presentations</option>
                  <option value="short">One-Shots</option>
                </select>
                <select
                  aria-label="Filter catalog by canon status"
                  value={canonFilter}
                  onChange={(e) => setCanonFilter(e.target.value)}
                  className="min-h-[40px] px-3 rounded-xl bg-[#0A0B1E]/90 border border-white/15 text-xs text-[#F3F4FF]"
                >
                  <option value="all">All Canon Tiers</option>
                  <option value="mcu-core">MCU Core</option>
                  <option value="mcu-adjacent">MCU Adjacent</option>
                  <option value="legacy-tv">Legacy TV / Defenders</option>
                  <option value="sony">Sony Spider-Verse</option>
                  <option value="fox">Fox X-Men / FF</option>
                  <option value="animated-alt">Animated Alternates</option>
                  <option value="disputed">Disputed</option>
                </select>
                <select
                  aria-label="Filter catalog by phase"
                  value={phaseFilter}
                  onChange={(e) => setPhaseFilter(e.target.value)}
                  className="min-h-[40px] px-3 rounded-xl bg-[#0A0B1E]/90 border border-white/15 text-xs text-[#F3F4FF]"
                >
                  <option value="all">All Phases</option>
                  {[1, 2, 3, 4, 5, 6, 7].map((p) => (
                    <option key={p} value={String(p)}>
                      Phase {p}
                    </option>
                  ))}
                  <option value="other">Multiverse / Legacy</option>
                </select>
              </div>
            </div>

            <div className="space-y-3">
              {filteredTitles.map((t) => {
                const watched = watchedTitleIds.includes(t.id);
                return (
                  <GlassPanel
                    key={t.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-white/10"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <span className="font-display text-2xl font-bold text-[#F3F4FF]/20 w-10 shrink-0 text-center">
                        {t.phase ? `P${t.phase}` : 'MV'}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                          <span className="text-[#D4AF37] uppercase">{t.kind}</span>
                          <span className="text-[#9EA3C7]">· {t.releaseDate}</span>
                          <span className="px-2 py-0.5 rounded-full bg-white/10 text-[#F3F4FF]">
                            {t.canonStatus}
                          </span>
                          {t.prov.verification === 'unverified' && (
                            <span className="px-2 py-0.5 rounded-full bg-[#F59E0B]/20 text-[#F59E0B]">
                              unverified / announced
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1 font-display text-lg text-[#F3F4FF]">{t.name}</h3>
                        {t.canonNote && <p className="mt-0.5 text-xs text-[#9EA3C7]">{t.canonNote}</p>}
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-pressed={watched}
                      onClick={() => toggleWatchedTitle(t.id)}
                      className={`min-h-[40px] px-4 inline-flex items-center gap-1.5 rounded-full text-xs font-mono border shrink-0 cursor-pointer ${
                        watched
                          ? 'bg-[#10B981]/20 border-[#10B981] text-[#F3F4FF]'
                          : 'bg-white/5 border-white/15 text-[#9EA3C7] hover:text-[#F3F4FF]'
                      }`}
                    >
                      {watched && <Check className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />}
                      <span>{watched ? 'Watched' : 'Mark Watched'}</span>
                    </button>
                  </GlassPanel>
                );
              })}
            </div>
          </section>
        )}

        {/* Featured Characters (Editorial Asymmetric Rows) */}
        <section aria-labelledby="u-chars-heading">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 id="u-chars-heading" className="font-display text-2xl text-[#F3F4FF]">
              Central Figures ({characters.length} total)
            </h2>
            <Link
              href={`/characters?universe=${franchise.slug}`}
              className="text-sm text-[#D4AF37] hover:underline inline-flex items-center gap-1"
            >
              <span>Explore Full Constellation</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="space-y-3">
            {featuredChars.map((c, idx) => (
              <GlassPanel
                key={c.slug}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-white/10"
              >
                <div className="flex items-start gap-4">
                  <span className="font-display text-3xl text-[#F3F4FF]/15 w-10 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <span className="font-mono text-xs uppercase tracking-wider text-[#D4AF37]">
                      {c.abilityType} · {c.era}
                    </span>
                    <h3 className="mt-1 font-display text-xl text-[#F3F4FF]">{c.name}</h3>
                    <p className="mt-1 text-sm text-[#9EA3C7] max-w-2xl">{c.summary}</p>
                  </div>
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
                  className="min-h-[42px] px-4 inline-flex items-center gap-2 rounded-full cv-btn-accent text-xs font-medium shrink-0"
                >
                  <span>Inspect Dossier</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </GlassPanel>
            ))}
          </div>
        </section>

        {/* Key Chronology Nodes */}
        <section aria-labelledby="u-events-heading">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 id="u-events-heading" className="font-display text-2xl text-[#F3F4FF]">
              Key Chronology Nodes ({events.length} total)
            </h2>
            <Link
              href={`/timeline?universe=${franchise.slug}`}
              className="text-sm text-[#D4AF37] hover:underline inline-flex items-center gap-1"
            >
              <span>Full Multiverse Map</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="space-y-3">
            {featuredEvents.map((ev) => (
              <GlassPanel key={ev.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                    <span className="text-[#D4AF37]">{ev.inUniverseDate}</span>
                    {ev.releaseRef && <span className="text-[#9EA3C7]">· Release: {ev.releaseRef}</span>}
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

        {/* TMDB / Mock Media Reference */}
        <section aria-labelledby="u-media-heading">
          <h2 id="u-media-heading" className="font-display text-2xl text-[#F3F4FF] mb-4">
            TMDB Catalog Reference
          </h2>
          <ErrorBoundary fallbackTitle="Media Catalog Unavailable">
            {mediaResponse.ok ? (
              <div className="space-y-4">
                <div className="space-y-3">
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
                Catalog temporarily unavailable ({mediaResponse.error}). Local verified snapshot remains active.
              </GlassPanel>
            )}
          </ErrorBoundary>
        </section>
      </div>
    </div>
  );
}
