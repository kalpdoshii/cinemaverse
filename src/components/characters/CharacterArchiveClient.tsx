'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  Search,
  GitCompareArrows,
  ArrowRight,
  Check,
  Route,
  Layers,
  Eye,
} from 'lucide-react';
import type { Character, Franchise } from '@/data/schema';
import { findCharacterConnectionPath } from '@/lib/data/graphPath';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { RelationshipGraphCanvas } from './RelationshipGraphCanvas';

const ConstellationWebGL = dynamic(
  () => import('./ConstellationWebGL').then((m) => m.ConstellationWebGL),
  { ssr: false }
);

const PAGE_SIZE = 36;

export function CharacterArchiveClient({
  characters,
  franchises,
  initialUniverse = 'all',
}: {
  characters: Character[];
  franchises: Franchise[];
  initialUniverse?: string;
}) {
  const saveComparison = useCinemaverseStore((s) => s.saveComparison);
  const activeBranchId = useCinemaverseStore((s) => s.activeBranchId);
  const unlockSecret = useCinemaverseStore((s) => s.unlockSecret);

  const [query, setQuery] = useState('');
  const [universeFilter, setUniverseFilter] = useState(initialUniverse);
  const [abilityFilter, setAbilityFilter] = useState('all');
  const [eraFilter, setEraFilter] = useState('all');
  const [affiliationFilter, setAffiliationFilter] = useState('all');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    characters.find((c) => c.slug === 'tony-stark')?.slug ?? characters[0]?.slug ?? null
  );
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  // Constellation v2 controls
  const [clusterByTeam, setClusterByTeam] = useState(true);
  const [use2DGraph, setUse2DGraph] = useState(false);
  const [mobileTab, setMobileTab] = useState<'graph' | 'pathfinder' | 'directory'>('graph');
  const [pathStart, setPathStart] = useState('tony-stark');
  const [pathEnd, setPathEnd] = useState('loki-variant-2012');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  const abilityTypes = useMemo(
    () => Array.from(new Set(characters.map((c) => c.abilityType))).sort(),
    [characters]
  );
  const eras = useMemo(
    () => Array.from(new Set(characters.map((c) => c.era))).sort(),
    [characters]
  );
  const affiliations = useMemo(
    () => Array.from(new Set(characters.flatMap((c) => c.affiliations))).sort(),
    [characters]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return characters.filter((c) => {
      if (universeFilter !== 'all' && c.franchise !== universeFilter) return false;
      if (abilityFilter !== 'all' && c.abilityType !== abilityFilter) return false;
      if (eraFilter !== 'all' && c.era !== eraFilter) return false;
      if (affiliationFilter !== 'all' && !c.affiliations.includes(affiliationFilter))
        return false;
      if (activeBranchId && c.franchise === 'mcu') {
        const des = (c.earthDesignation ?? '').toLowerCase();
        if (activeBranchId === 'branch-earth-10005' && !des.includes('10005') && c.canonStatus !== 'fox')
          return false;
        if (activeBranchId === 'branch-earth-828' && !des.includes('828')) return false;
      }
      if (q) {
        const hay = `${c.name} ${c.aliases.join(' ')} ${c.affiliations.join(' ')} ${c.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    abilityFilter,
    activeBranchId,
    affiliationFilter,
    characters,
    eraFilter,
    query,
    universeFilter,
  ]);

  const connectionResult = useMemo(
    () => findCharacterConnectionPath(characters, pathStart, pathEnd),
    [characters, pathStart, pathEnd]
  );

  const selectedChar =
    filtered.find((c) => c.slug === selectedSlug) ?? filtered[0] ?? null;

  const toggleCompare = (slug: string) => {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 3) return [...prev.slice(1), slug];
      return [...prev, slug];
    });
  };

  const comparedChars = compareSlugs
    .map((s) => characters.find((c) => c.slug === s))
    .filter((c): c is Character => Boolean(c));

  const sharedAffiliations = useMemo(() => {
    if (comparedChars.length < 2) return [];
    const first = comparedChars[0]!.affiliations;
    return first.filter((a) => comparedChars.every((c) => c.affiliations.includes(a)));
  }, [comparedChars]);

  const sharedAppearances = useMemo(() => {
    if (comparedChars.length < 2) return [];
    const first = comparedChars[0]!.appearances.map((a) => a.title);
    return first.filter((t) =>
      comparedChars.every((c) => c.appearances.some((ap) => ap.title === t))
    );
  }, [comparedChars]);

  const pagedDirectory = filtered.slice(0, visibleLimit);

  const fallback2D = (
    <RelationshipGraphCanvas
      characters={filtered.slice(0, 140)}
      franchises={franchises}
      selectedSlug={selectedChar?.slug ?? null}
      onSelectCharacter={setSelectedSlug}
    />
  );

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-24 pb-16 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
            Module C · Constellation v2 ({characters.length} Entities)
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] text-[#F3F4FF]">
            Character Archive
          </h1>
          <p className="mt-2 max-w-2xl text-[#9EA3C7]">
            WebGL-instanced constellation clustered by team, six-degrees pathfinding between any two characters, and side-by-side stat comparison.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/variants"
            className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-full cv-glass border border-white/15 text-xs font-mono text-[#F3F4FF] hover:border-[#D4AF37]/60"
          >
            <span>Variant Explorer</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
          <Button
            variant={compareSlugs.length >= 2 ? 'gold' : 'secondary'}
            disabled={compareSlugs.length < 2}
            onClick={() => {
              saveComparison(compareSlugs);
              setCompareOpen(true);
            }}
          >
            <GitCompareArrows className="w-4 h-4" aria-hidden="true" />
            <span>Compare ({compareSlugs.length}/3)</span>
          </Button>
        </div>
      </div>

      {/* Instant Search + Filter Controls */}
      <GlassPanel className="p-4 sm:p-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2 relative">
          <label htmlFor="char-search" className="sr-only">
            Search characters
          </label>
          <Search
            className="w-4 h-4 text-[#9EA3C7] absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            id="char-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleLimit(PAGE_SIZE);
            }}
            placeholder="Search 500+ characters, aliases, or teams..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#0A0B1E]/80 border border-white/15 text-sm text-[#F3F4FF] placeholder:text-[#9EA3C7]"
          />
        </div>

        <select
          aria-label="Filter by universe"
          value={universeFilter}
          onChange={(e) => {
            setUniverseFilter(e.target.value);
            setVisibleLimit(PAGE_SIZE);
          }}
          className="w-full min-h-[44px] px-3 rounded-xl bg-[#0A0B1E]/80 border border-white/15 text-sm text-[#F3F4FF]"
        >
          <option value="all">All Universes</option>
          {franchises.map((f) => (
            <option key={f.slug} value={f.slug}>
              {f.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by ability type"
          value={abilityFilter}
          onChange={(e) => setAbilityFilter(e.target.value)}
          className="w-full min-h-[44px] px-3 rounded-xl bg-[#0A0B1E]/80 border border-white/15 text-sm text-[#F3F4FF]"
        >
          <option value="all">All Abilities</option>
          {abilityTypes.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by era"
          value={eraFilter}
          onChange={(e) => setEraFilter(e.target.value)}
          className="w-full min-h-[44px] px-3 rounded-xl bg-[#0A0B1E]/80 border border-white/15 text-sm text-[#F3F4FF]"
        >
          <option value="all">All Eras</option>
          {eras.map((er) => (
            <option key={er} value={er}>
              {er}
            </option>
          ))}
        </select>

        <div className="sm:col-span-2 lg:col-span-5 flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="filter-affiliation" className="text-xs font-mono text-[#9EA3C7]">
              Affiliation:
            </label>
            <select
              id="filter-affiliation"
              value={affiliationFilter}
              onChange={(e) => setAffiliationFilter(e.target.value)}
              className="min-h-[38px] px-3 rounded-lg bg-[#0A0B1E]/80 border border-white/15 text-xs text-[#F3F4FF]"
            >
              <option value="all">Any Affiliation</option>
              {affiliations.map((af) => (
                <option key={af} value={af}>
                  {af}
                </option>
              ))}
            </select>
            <Button
              size="sm"
              variant={clusterByTeam ? 'primary' : 'secondary'}
              onClick={() => setClusterByTeam((v) => !v)}
            >
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{clusterByTeam ? 'Clustered by Team' : 'Global Force'}</span>
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setUse2DGraph((v) => !v)}
            >
              <Eye className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>{use2DGraph ? 'WebGL 3D View' : '2D Fallback'}</span>
            </Button>
          </div>
          <p className="text-xs font-mono text-[#D4AF37]">{filtered.length} characters matched</p>
        </div>
      </GlassPanel>

      {/* Mobile View Switcher (Mobile-First Rework) */}
      <div className="flex md:hidden gap-2" role="tablist" aria-label="Character view mode">
        {(['graph', 'pathfinder', 'directory'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={mobileTab === tab}
            onClick={() => setMobileTab(tab)}
            className={`flex-1 min-h-[42px] rounded-full text-xs font-mono uppercase cursor-pointer border ${
              mobileTab === tab
                ? 'cv-btn-accent'
                : 'cv-glass text-[#9EA3C7] border-white/10'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Constellation Graph + Selected Preview */}
      <div className={`grid gap-6 lg:grid-cols-3 ${mobileTab !== 'graph' ? 'hidden md:grid' : ''}`}>
        <div className="lg:col-span-2">
          {use2DGraph ? (
            fallback2D
          ) : (
            <ConstellationWebGL
              characters={filtered}
              franchises={franchises}
              selectedSlug={selectedChar?.slug ?? null}
              highlightedPath={connectionResult.found ? connectionResult.path : []}
              clusterByTeam={clusterByTeam}
              onSelectCharacter={setSelectedSlug}
              fallback2D={fallback2D}
            />
          )}
        </div>

        <GlassPanel strong goldTop className="p-6 flex flex-col justify-between">
          {selectedChar ? (
            <>
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
                  {selectedChar.franchise} · {selectedChar.abilityType}
                </p>
                <h2 className="mt-2 font-display text-2xl text-[#F3F4FF]">
                  {selectedChar.name}
                </h2>
                <p className="mt-1 text-xs font-mono text-[#9EA3C7]">
                  {selectedChar.aliases.join(' · ') || selectedChar.earthDesignation || selectedChar.era}
                </p>
                <p className="mt-3 text-sm text-[#9EA3C7]">{selectedChar.summary}</p>

                <div className="mt-4 space-y-2">
                  {selectedChar.abilities.slice(0, 4).map((ab) => (
                    <div key={ab.name} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-[#F3F4FF]">{ab.name}</span>
                        <span className="font-mono text-[#D4AF37]">{ab.rating}/5</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-[var(--cv-u-accent)] rounded-full"
                          style={{ width: `${(ab.rating / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                <Link
                  href={`/characters/${selectedChar.slug}`}
                  className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-full cv-btn-accent text-sm font-medium"
                >
                  <span>Full Profile</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => toggleCompare(selectedChar.slug)}
                >
                  {compareSlugs.includes(selectedChar.slug) ? 'Selected' : 'Add to Compare'}
                </Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-[#9EA3C7]">No characters match the active filters.</p>
          )}
        </GlassPanel>
      </div>

      {/* Path-Finding: How are X and Y connected? */}
      <GlassPanel
        strong
        className={`p-6 space-y-4 ${mobileTab !== 'pathfinder' ? 'hidden md:block' : ''}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Route className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
            <h2 className="font-display text-xl text-[#F3F4FF]">
              Constellation Path-Finder (&ldquo;How are X and Y connected?&rdquo;)
            </h2>
          </div>
          <span className="font-mono text-xs text-[#D4AF37]">
            {connectionResult.found
              ? `${connectionResult.steps.length} Hop${connectionResult.steps.length === 1 ? '' : 's'} Found`
              : 'No Direct Link'}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="path-start" className="text-xs font-mono text-[#9EA3C7]">
              Origin Character
            </label>
            <select
              id="path-start"
              value={pathStart}
              onChange={(e) => {
                setPathStart(e.target.value);
                unlockSecret('secret-marvel-pathfinder');
              }}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl bg-[#0A0B1E]/90 border border-white/15 text-sm text-[#F3F4FF]"
            >
              {characters.slice(0, 120).map((c) => (
                <option key={`ps-${c.slug}`} value={c.slug}>
                  {c.name} ({c.franchise})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="path-end" className="text-xs font-mono text-[#9EA3C7]">
              Destination Character
            </label>
            <select
              id="path-end"
              value={pathEnd}
              onChange={(e) => setPathEnd(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl bg-[#0A0B1E]/90 border border-white/15 text-sm text-[#F3F4FF]"
            >
              {characters.slice(0, 120).map((c) => (
                <option key={`pe-${c.slug}`} value={c.slug}>
                  {c.name} ({c.franchise})
                </option>
              ))}
            </select>
          </div>
        </div>

        {connectionResult.found && connectionResult.steps.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {connectionResult.steps.map((st, idx) => {
              const fromChar = characters.find((c) => c.slug === st.from);
              const toChar = characters.find((c) => c.slug === st.to);
              return (
                <div
                  key={`${st.from}-${st.to}-${idx}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-[#D4AF37]/40 px-3.5 py-1.5 text-xs"
                >
                  <span className="text-[#F3F4FF] font-medium">{fromChar?.name ?? st.from}</span>
                  <span className="font-mono text-[#D4AF37]">—[{st.via}]→</span>
                  <span className="text-[#F3F4FF] font-medium">{toChar?.name ?? st.to}</span>
                </div>
              );
            })}
          </div>
        )}
      </GlassPanel>

      {/* Paginated / Virtualized Directory */}
      <section
        aria-label="Character Directory"
        className={mobileTab !== 'directory' ? 'hidden md:block' : ''}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl text-[#F3F4FF]">
            Directory ({pagedDirectory.length} of {filtered.length})
          </h2>
        </div>
        <div className="space-y-3">
          {pagedDirectory.map((c) => {
            const inCompare = compareSlugs.includes(c.slug);
            return (
              <GlassPanel
                key={c.slug}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-white/10"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                    <span className="text-[#D4AF37] uppercase">{c.franchise}</span>
                    <span className="text-[#9EA3C7]">· {c.abilityType}</span>
                    {c.earthDesignation && (
                      <span className="text-[#9EA3C7]">· {c.earthDesignation}</span>
                    )}
                  </div>
                  <h3 className="mt-1 font-display text-xl text-[#F3F4FF]">{c.name}</h3>
                  <p className="mt-1 text-sm text-[#9EA3C7] line-clamp-2">{c.summary}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-pressed={inCompare}
                    onClick={() => toggleCompare(c.slug)}
                    className={`min-h-[40px] px-3.5 inline-flex items-center gap-1.5 rounded-full text-xs border cursor-pointer ${
                      inCompare
                        ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#F3F4FF]'
                        : 'border-white/15 text-[#9EA3C7] hover:text-[#F3F4FF]'
                    }`}
                  >
                    {inCompare && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{inCompare ? 'Comparing' : 'Compare'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedSlug(c.slug)}
                    className="min-h-[40px] px-3 rounded-full cv-glass border border-white/15 text-xs font-mono text-[#9EA3C7] hover:text-[#F3F4FF] cursor-pointer"
                  >
                    Focus
                  </button>
                  <Link
                    href={`/characters/${c.slug}`}
                    className="min-h-[40px] px-4 inline-flex items-center gap-1.5 rounded-full cv-btn-accent text-xs font-medium"
                  >
                    <span>Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </GlassPanel>
            );
          })}
        </div>

        {visibleLimit < filtered.length && (
          <div className="mt-6 text-center">
            <Button
              variant="secondary"
              onClick={() => setVisibleLimit((v) => v + PAGE_SIZE)}
            >
              Load More Characters ({filtered.length - visibleLimit} remaining)
            </Button>
          </div>
        )}
      </section>

      {/* Side-by-Side Character Compare Dialog */}
      <Dialog
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Character Comparison Matrix"
        description="Animated ability overlays, shared affiliations, and cross-title appearances."
        className="max-w-4xl"
      >
        {comparedChars.length < 2 ? (
          <p className="text-sm text-[#9EA3C7]">Select at least two characters to compare.</p>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              {comparedChars.map((c) => (
                <div key={c.slug} className="rounded-xl bg-white/5 p-4 border border-white/10">
                  <p className="font-mono text-xs uppercase text-[#D4AF37]">{c.franchise}</p>
                  <h3 className="font-display text-lg text-[#F3F4FF] mt-1">{c.name}</h3>
                  <p className="text-xs text-[#9EA3C7] mt-1">{c.affiliations.join(', ')}</p>
                  <div className="mt-4 space-y-2">
                    {c.abilities.map((ab) => (
                      <div key={ab.name}>
                        <div className="flex justify-between text-xs">
                          <span>{ab.name}</span>
                          <span className="font-mono text-[#D4AF37]">{ab.rating}/5</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden mt-1">
                          <div
                            className="h-full bg-[#2D6BFF] transition-all duration-500"
                            style={{ width: `${(ab.rating / 5) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-white/5 p-4 border border-white/10">
                <p className="font-mono text-xs uppercase text-[#D4AF37]">Shared Affiliations</p>
                <p className="mt-2 text-sm text-[#F3F4FF]">
                  {sharedAffiliations.length > 0 ? sharedAffiliations.join(', ') : 'None shared across all selected'}
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-4 border border-white/10">
                <p className="font-mono text-xs uppercase text-[#D4AF37]">Shared Appearances</p>
                <p className="mt-2 text-sm text-[#F3F4FF]">
                  {sharedAppearances.length > 0 ? sharedAppearances.join(', ') : 'Distinct solo appearances'}
                </p>
              </div>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
