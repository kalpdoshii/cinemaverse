'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, GitCompareArrows, ArrowRight, Check } from 'lucide-react';
import type { Character, Franchise } from '@/data/schema';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { RelationshipGraphCanvas } from './RelationshipGraphCanvas';

export function CharacterArchiveClient({
  characters,
  franchises,
  initialUniverse = 'all',
}: {
  characters: Character[];
  franchises: Franchise[];
  initialUniverse?: string;
}) {
  const [query, setQuery] = useState('');
  const [universeFilter, setUniverseFilter] = useState(initialUniverse);
  const [abilityFilter, setAbilityFilter] = useState('all');
  const [eraFilter, setEraFilter] = useState('all');
  const [affiliationFilter, setAffiliationFilter] = useState('all');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    characters[0]?.slug ?? null
  );
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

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
      if (q) {
        const hay = `${c.name} ${c.aliases.join(' ')} ${c.affiliations.join(' ')} ${c.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [abilityFilter, affiliationFilter, characters, eraFilter, query, universeFilter]);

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

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-24 pb-16 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
            Module C · Relationship Constellation
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] text-[#F3F4FF]">
            Character Archive
          </h1>
          <p className="mt-2 max-w-2xl text-[#9EA3C7]">
            Explore character bonds across the constellation, filter by ability or era, or select up to three characters for side-by-side comparison.
          </p>
        </div>

        <Button
          variant={compareSlugs.length >= 2 ? 'gold' : 'secondary'}
          disabled={compareSlugs.length < 2}
          onClick={() => setCompareOpen(true)}
        >
          <GitCompareArrows className="w-4 h-4" aria-hidden="true" />
          <span>Compare ({compareSlugs.length}/3)</span>
        </Button>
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
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, alias, or affiliation..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#0A0B1E]/80 border border-white/15 text-sm text-[#F3F4FF] placeholder:text-[#9EA3C7]"
          />
        </div>

        <div>
          <label htmlFor="filter-universe" className="sr-only">
            Filter by universe
          </label>
          <select
            id="filter-universe"
            value={universeFilter}
            onChange={(e) => setUniverseFilter(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-xl bg-[#0A0B1E]/80 border border-white/15 text-sm text-[#F3F4FF]"
          >
            <option value="all">All Universes</option>
            {franchises.map((f) => (
              <option key={f.slug} value={f.slug}>
                {f.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-ability" className="sr-only">
            Filter by ability type
          </label>
          <select
            id="filter-ability"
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
        </div>

        <div className="flex gap-2">
          <label htmlFor="filter-era" className="sr-only">
            Filter by era
          </label>
          <select
            id="filter-era"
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
        </div>

        <div className="sm:col-span-2 lg:col-span-5 flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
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
          </div>
          <p className="text-xs font-mono text-[#D4AF37]">{filtered.length} characters visible</p>
        </div>
      </GlassPanel>

      {/* Constellation Graph + Selected Preview */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RelationshipGraphCanvas
            characters={filtered}
            franchises={franchises}
            selectedSlug={selectedChar?.slug ?? null}
            onSelectCharacter={setSelectedSlug}
          />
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
                  {selectedChar.aliases.join(' · ')}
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

      {/* Keyboard-Accessible Directory Roster */}
      <section aria-label="Character Directory">
        <h2 className="font-display text-xl text-[#F3F4FF] mb-4">Directory & Compare Selection</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => {
            const inCompare = compareSlugs.includes(c.slug);
            return (
              <GlassPanel key={c.slug} className="p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs uppercase text-[#D4AF37]">
                      {c.franchise}
                    </span>
                    <button
                      type="button"
                      aria-pressed={inCompare}
                      onClick={() => toggleCompare(c.slug)}
                      className={`min-h-[34px] px-3 inline-flex items-center gap-1.5 rounded-full text-xs border cursor-pointer ${
                        inCompare
                          ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#F3F4FF]'
                          : 'border-white/15 text-[#9EA3C7] hover:text-[#F3F4FF]'
                      }`}
                    >
                      {inCompare && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      <span>{inCompare ? 'Comparing' : 'Compare'}</span>
                    </button>
                  </div>
                  <h3 className="mt-2 font-display text-xl text-[#F3F4FF]">{c.name}</h3>
                  <p className="mt-1 text-sm text-[#9EA3C7] line-clamp-2">{c.summary}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setSelectedSlug(c.slug)}
                    className="text-xs font-mono text-[#9EA3C7] hover:text-[#F3F4FF] cursor-pointer"
                  >
                    Highlight in Graph
                  </button>
                  <Link
                    href={`/characters/${c.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-medium text-[#F3F4FF] hover:text-[#D4AF37]"
                  >
                    <span>Profile</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </GlassPanel>
            );
          })}
        </div>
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
