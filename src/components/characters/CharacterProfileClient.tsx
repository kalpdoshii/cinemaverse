'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, UserCircle2, CopyCheck } from 'lucide-react';
import type { Actor, Character, Franchise } from '@/data/schema';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Slider } from '@/components/ui/Slider';

function AbilityRadar({ abilities, accent }: { abilities: Character['abilities']; accent: string }) {
  const size = 240;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 88;
  const count = abilities.length;

  const polygonPoints = abilities
    .map((ab, idx) => {
      const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
      const r = (ab.rating / 5) * maxR;
      return `${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`;
    })
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-full max-w-[260px] mx-auto"
      role="img"
      aria-label="Character ability radial chart"
    >
      {[1, 2, 3, 4, 5].map((ring) => (
        <circle
          key={ring}
          cx={cx}
          cy={cy}
          r={(ring / 5) * maxR}
          fill="none"
          stroke="rgba(243,244,255,0.12)"
          strokeWidth="1"
        />
      ))}
      {abilities.map((ab, idx) => {
        const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
        const x2 = cx + Math.cos(angle) * maxR;
        const y2 = cy + Math.sin(angle) * maxR;
        const lx = cx + Math.cos(angle) * (maxR + 18);
        const ly = cy + Math.sin(angle) * (maxR + 18);
        return (
          <g key={ab.name}>
            <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="rgba(243,244,255,0.14)" strokeWidth="1" />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#9EA3C7"
              fontSize="9"
            >
              {ab.name}
            </text>
          </g>
        );
      })}
      <polygon points={polygonPoints} fill={`${accent}44`} stroke={accent} strokeWidth="2" />
    </svg>
  );
}

export function CharacterProfileClient({
  character,
  franchise,
  relatedCharacters,
  actors = [],
  variants = [],
}: {
  character: Character;
  franchise: Franchise;
  relatedCharacters: Character[];
  actors?: Actor[];
  variants?: Character[];
}) {
  const [evoIdx, setEvoIdx] = useState(0);
  const currentEvo = character.evolution[evoIdx] ?? character.evolution[0]!;

  return (
    <div
      className="mx-auto max-w-6xl px-5 sm:px-8 pt-24 pb-16 space-y-10"
      style={{ ['--cv-u-accent' as string]: franchise.theme.accent }}
    >
      <Link
        href="/characters"
        className="inline-flex items-center gap-2 text-sm text-[#9EA3C7] hover:text-[#F3F4FF]"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Character Archive</span>
      </Link>

      {/* Hero */}
      <GlassPanel strong goldTop className="p-7 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p
              className="font-mono text-xs uppercase tracking-[0.25em]"
              style={{ color: franchise.theme.accent }}
            >
              {franchise.name} · {character.abilityType} · {character.era}
              {character.earthDesignation ? ` · ${character.earthDesignation}` : ''}
            </p>
            <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.5rem)] text-[#F3F4FF]">
              {character.name}
            </h1>
            {character.aliases.length > 0 && (
              <p className="mt-1 font-mono text-xs text-[#D4AF37]">
                Aliases: {character.aliases.join(' · ')}
              </p>
            )}
            {character.status && (
              <p className="mt-1 font-mono text-xs text-[#9EA3C7]">
                Status: {character.status.label.toUpperCase()}
                {character.status.note ? ` — ${character.status.note}` : ''}
              </p>
            )}
          </div>
          <Link
            href={`/universes/${franchise.slug}`}
            className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-full cv-glass border border-white/15 text-sm text-[#F3F4FF] hover:border-[#D4AF37]/60"
          >
            <span>Explore {franchise.name}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <p className="mt-5 text-base sm:text-lg text-[#9EA3C7] max-w-3xl">{character.summary}</p>

        <div className="mt-6 flex flex-wrap gap-2">
          {character.affiliations.map((aff) => (
            <span
              key={aff}
              className="px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-mono text-[#F3F4FF]"
            >
              {aff}
            </span>
          ))}
        </div>

        {/* Portrayed By (Actor Linking) */}
        {actors.length > 0 && (
          <div className="mt-5 pt-5 border-t border-white/10 flex flex-wrap items-center gap-3">
            <span className="text-xs font-mono uppercase text-[#D4AF37] flex items-center gap-1.5">
              <UserCircle2 className="w-4 h-4" aria-hidden="true" />
              Portrayed By:
            </span>
            {actors.map((act) => (
              <Link
                key={act.id}
                href={`/actors/${act.id}`}
                className="min-h-[36px] px-3.5 inline-flex items-center gap-1.5 rounded-full cv-glass border border-white/15 hover:border-[#D4AF37] text-xs font-medium text-[#F3F4FF]"
              >
                <span>{act.name}</span>
                <ArrowRight className="w-3 h-3 text-[#D4AF37]" aria-hidden="true" />
              </Link>
            ))}
          </div>
        )}
      </GlassPanel>

      {/* Variants Callout */}
      {variants.length > 1 && (
        <GlassPanel className="p-6 border border-[#8B4DFF]/40">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <CopyCheck className="w-5 h-5 text-[#8B4DFF]" aria-hidden="true" />
              <h2 className="font-display text-xl text-[#F3F4FF]">
                Multiverse Variants ({variants.length})
              </h2>
            </div>
            <Link
              href={`/variants?root=${character.slug}`}
              className="text-xs font-mono text-[#D4AF37] hover:underline inline-flex items-center gap-1"
            >
              <span>Compare Variants Side-by-Side</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {variants.map((v) => (
              <Link
                key={v.slug}
                href={`/characters/${v.slug}`}
                className={`min-h-[38px] px-3.5 inline-flex items-center gap-2 rounded-full text-xs border ${
                  v.slug === character.slug
                    ? 'cv-btn-accent'
                    : 'cv-glass border-white/15 text-[#9EA3C7] hover:text-[#F3F4FF]'
                }`}
              >
                <span>{v.name}</span>
                {v.earthDesignation && (
                  <span className="font-mono text-[10px] text-[#D4AF37]">{v.earthDesignation}</span>
                )}
              </Link>
            ))}
          </div>
        </GlassPanel>
      )}

      {/* Abilities Radial + Evolution / Appearances */}
      <div className="grid gap-6 md:grid-cols-2">
        <GlassPanel className="p-6">
          <h2 className="font-display text-xl text-[#F3F4FF] mb-4">Capability Profile</h2>
          <AbilityRadar abilities={character.abilities} accent={franchise.theme.accent} />
          <div className="mt-4 space-y-2">
            {character.abilities.map((ab) => (
              <div
                key={ab.name}
                className="flex items-center justify-between text-xs border-b border-white/5 pb-1.5"
              >
                <span className="text-[#F3F4FF]">
                  {ab.name}
                  {ab.note ? <span className="text-[#9EA3C7]"> — {ab.note}</span> : null}
                </span>
                <span className="font-mono text-[#D4AF37]">{ab.rating}/5</span>
              </div>
            ))}
          </div>
        </GlassPanel>

        <div className="space-y-6">
          <GlassPanel strong goldTop className="p-6">
            <h2 className="font-display text-xl text-[#F3F4FF] mb-4">Character Evolution</h2>
            {character.evolution.length > 1 ? (
              <Slider
                label="Story Period"
                min={0}
                max={character.evolution.length - 1}
                value={evoIdx}
                onChange={setEvoIdx}
                valueLabel={currentEvo.period}
              />
            ) : null}
            <div className="mt-5 rounded-xl bg-white/5 p-4 border border-white/10">
              <p className="font-mono text-xs uppercase text-[#D4AF37]">{currentEvo.period}</p>
              <p className="mt-2 text-sm text-[#F3F4FF]">{currentEvo.summary}</p>
              <ul className="mt-3 space-y-1 text-xs text-[#9EA3C7] list-disc list-inside">
                {currentEvo.changes.map((chg) => (
                  <li key={chg}>{chg}</li>
                ))}
              </ul>
            </div>
          </GlassPanel>

          <GlassPanel className="p-6">
            <h2 className="font-display text-xl text-[#F3F4FF] mb-3">Key Appearances</h2>
            <ul className="space-y-2 text-sm">
              {character.appearances.map((ap) => (
                <li
                  key={ap.title}
                  className="flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5"
                >
                  <span className="text-[#F3F4FF]">{ap.title}</span>
                  <span className="font-mono text-xs text-[#D4AF37]">
                    {ap.kind.toUpperCase()} {ap.year ?? ''}
                  </span>
                </li>
              ))}
            </ul>
          </GlassPanel>
        </div>
      </div>

      {/* Relationships */}
      {character.relationships.length > 0 && (
        <GlassPanel className="p-6">
          <h2 className="font-display text-xl text-[#F3F4FF] mb-4">Constellation Bonds</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {character.relationships.map((rel) => {
              const targetChar = relatedCharacters.find((rc) => rc.slug === rel.target);
              return (
                <div
                  key={`${rel.target}-${rel.type}`}
                  className="rounded-xl bg-white/5 p-4 border border-white/10 flex flex-col justify-between gap-2"
                >
                  <div>
                    <p className="font-mono text-xs uppercase text-[#D4AF37]">{rel.type}</p>
                    <p className="mt-1 font-display text-lg text-[#F3F4FF]">
                      {targetChar?.name ?? rel.target}
                    </p>
                    {rel.note && <p className="mt-1 text-xs text-[#9EA3C7]">{rel.note}</p>}
                  </div>
                  {targetChar && (
                    <Link
                      href={`/characters/${targetChar.slug}`}
                      className="text-xs font-medium text-[#2D6BFF] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Open Dossier</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </GlassPanel>
      )}

      {character.prov && (
        <p className="text-xs font-mono text-[#9EA3C7]">
          Provenance: {character.prov.source} ({character.prov.verification})
          {character.prov.license ? ` · ${character.prov.license}` : ''}
        </p>
      )}
    </div>
  );
}
