'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Gem } from 'lucide-react';
import type { Artifact, Character, Title } from '@/data/schema';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { GlassPanel } from '@/components/ui/GlassPanel';

export function StonesTrackerClient({
  artifacts,
  characters,
  titles,
}: {
  artifacts: Artifact[];
  characters: Character[];
  titles: Title[];
}) {
  const unlockSecret = useCinemaverseStore((s) => s.unlockSecret);

  const stones = artifacts.filter((a) => a.type === 'stone');
  const relics = artifacts.filter((a) => a.type !== 'stone');

  const [selectedId, setSelectedId] = useState(stones[0]?.id ?? artifacts[0]?.id ?? '');
  const [inspectedStones, setInspectedStones] = useState<string[]>(() =>
    stones[0] ? [stones[0].id] : []
  );

  const active = artifacts.find((a) => a.id === selectedId) ?? artifacts[0];

  const selectArtifact = (art: Artifact) => {
    setSelectedId(art.id);
    if (art.type === 'stone' && !inspectedStones.includes(art.id)) {
      const next = [...inspectedStones, art.id];
      setInspectedStones(next);
      if (next.length >= 6) {
        unlockSecret('secret-marvel-six-stones');
      }
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-24 pb-16 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
            Cosmic Singularities & Relics
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] text-[#F3F4FF]">
            Infinity Stones Tracker
          </h1>
          <p className="mt-2 max-w-2xl text-[#9EA3C7]">
            Inspect all six Infinity Stones to trace every holder across space and time. Collecting all six readings unlocks a Secret Ledger entry.
          </p>
        </div>

        <div className="px-4 py-2 rounded-full cv-glass border border-[#D4AF37]/40 font-mono text-xs text-[#D4AF37]">
          Stones Inspected: {inspectedStones.length} / {stones.length}
        </div>
      </div>

      {/* Interactive Hexagonal / Orbital Infinity Stone Selector */}
      <div className="grid gap-6 lg:grid-cols-5">
        <GlassPanel strong goldTop className="lg:col-span-2 p-6 flex flex-col justify-between gap-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {stones.map((st) => {
              const isSelected = st.id === active?.id;
              const isInspected = inspectedStones.includes(st.id);
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => selectArtifact(st)}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'bg-white/12 border-[#D4AF37] shadow-lg'
                      : 'bg-white/5 border-white/10 hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="w-4 h-4 rounded-full"
                      style={{
                        backgroundColor: st.stoneColor ?? '#2D6BFF',
                        boxShadow: `0 0 16px ${st.stoneColor ?? '#2D6BFF'}`,
                      }}
                      aria-hidden="true"
                    />
                    {isInspected && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
                    )}
                  </div>
                  <span className="font-display text-sm text-[#F3F4FF] leading-tight">
                    {st.name.split('(')[0]?.trim()}
                  </span>
                </button>
              );
            })}
          </div>

          <div>
            <p className="font-mono text-xs uppercase text-[#9EA3C7] mb-2">Legendary Relics</p>
            <div className="flex flex-wrap gap-2">
              {relics.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => selectArtifact(rel)}
                  className={`min-h-[38px] px-3.5 rounded-full text-xs border cursor-pointer ${
                    rel.id === active?.id
                      ? 'cv-btn-accent'
                      : 'cv-glass border-white/15 text-[#9EA3C7] hover:text-[#F3F4FF]'
                  }`}
                >
                  {rel.name}
                </button>
              ))}
            </div>
          </div>
        </GlassPanel>

        {/* Custody Timeline Journey */}
        <GlassPanel strong className="lg:col-span-3 p-6 sm:p-8 space-y-6">
          {active && (
            <>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#D4AF37] flex items-center gap-1.5">
                    <Gem className="w-4 h-4" aria-hidden="true" />
                    {active.type.toUpperCase()}
                  </span>
                  <h2 className="mt-2 font-display text-2xl sm:text-3xl text-[#F3F4FF]">
                    {active.name}
                  </h2>
                </div>
                {active.stoneColor && (
                  <div
                    aria-hidden="true"
                    className="w-12 h-12 rounded-full border border-white/25 shrink-0"
                    style={{
                      background: `radial-gradient(circle, #F3F4FF 0%, ${active.stoneColor} 65%, transparent 100%)`,
                      boxShadow: `0 0 36px ${active.stoneColor}`,
                    }}
                  />
                )}
              </div>

              <p className="text-base text-[#9EA3C7]">{active.summary}</p>

              <div className="space-y-4 relative pl-6 border-l-2 border-[#D4AF37]/40">
                {active.wielders.map((w, idx) => {
                  const char = characters.find((c) => (c.id ?? `char-${c.slug}`) === w.characterId);
                  const title = titles.find((t) => t.id === w.titleId);
                  return (
                    <div
                      key={`${w.characterId}-${w.titleId}-${idx}`}
                      className="relative rounded-2xl bg-white/5 p-4 border border-white/10"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -left-[33px] top-5 w-4 h-4 rounded-full border-2 border-[#030308]"
                        style={{ backgroundColor: active.stoneColor ?? '#D4AF37' }}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-display text-lg text-[#F3F4FF]">
                          {char?.name ?? w.characterId}
                        </p>
                        <span className="font-mono text-xs text-[#D4AF37]">
                          {title?.name ?? w.titleId} ({title?.releaseDate.slice(0, 4) ?? ''})
                        </span>
                      </div>
                      {w.note && <p className="mt-1 text-sm text-[#9EA3C7]">{w.note}</p>}
                      {char && (
                        <Link
                          href={`/characters/${char.slug}`}
                          className="mt-2 inline-flex items-center gap-1 text-xs text-[#2D6BFF] hover:underline"
                        >
                          <span>Inspect Wielder</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </GlassPanel>
      </div>
    </div>
  );
}
