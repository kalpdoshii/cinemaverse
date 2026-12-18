'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CopyCheck } from 'lucide-react';
import type { Character } from '@/data/schema';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { GlassPanel } from '@/components/ui/GlassPanel';

const VARIANT_GROUPS = [
  { id: 'loki', label: 'Loki Variants' },
  { id: 'peter-parker', label: 'Spider-Man Variants' },
  { id: 'kang-the-conqueror', label: 'Kang Variants' },
  { id: 'peggy-carter', label: 'Peggy / Captain Carter' },
];

export function VariantsClient({
  characters,
  initialRoot = 'loki',
}: {
  characters: Character[];
  initialRoot?: string;
}) {
  const unlockSecret = useCinemaverseStore((s) => s.unlockSecret);
  const [rootSlug, setRootSlug] = useState(
    VARIANT_GROUPS.some((g) => g.id === initialRoot) ? initialRoot : 'loki'
  );

  const family = useMemo(() => {
    const root = characters.find((c) => c.slug === rootSlug);
    if (!root) return [];
    const rootId = root.id ?? `char-${root.slug}`;
    return characters.filter((c) => {
      const cid = c.id ?? `char-${c.slug}`;
      return (
        cid === rootId ||
        c.variantOf === rootId ||
        (root.variants ?? []).includes(cid)
      );
    });
  }, [characters, rootSlug]);

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-24 pb-16 space-y-10">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
          Multiverse Divergence Side-by-Side
        </p>
        <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] text-[#F3F4FF]">
          Variant Explorer
        </h1>
        <p className="mt-2 max-w-2xl text-[#9EA3C7]">
          Compare parallel incarnations side by side—contrasting Earth designations, status, teams, and abilities.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Variant families">
        {VARIANT_GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            role="tab"
            aria-selected={rootSlug === g.id}
            onClick={() => {
              setRootSlug(g.id);
              unlockSecret('secret-marvel-variant-mirror');
            }}
            className={`min-h-[42px] px-4 rounded-full text-sm border cursor-pointer ${
              rootSlug === g.id
                ? 'cv-btn-accent'
                : 'cv-glass border-white/15 text-[#9EA3C7] hover:text-[#F3F4FF]'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {family.map((v) => (
          <GlassPanel key={v.slug} strong goldTop className="p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs font-mono">
                <span className="text-[#D4AF37]">{v.earthDesignation ?? 'Earth-616'}</span>
                <CopyCheck className="w-4 h-4 text-[#8B4DFF]" aria-hidden="true" />
              </div>
              <h2 className="mt-2 font-display text-2xl text-[#F3F4FF]">{v.name}</h2>
              {v.aliases.length > 0 && (
                <p className="mt-1 font-mono text-xs text-[#9EA3C7]">{v.aliases.join(' · ')}</p>
              )}
              <p className="mt-3 text-sm text-[#9EA3C7]">{v.summary}</p>

              <div className="mt-4 pt-4 border-t border-white/10 space-y-2 text-xs">
                <p className="text-[#F3F4FF]">
                  <span className="font-mono text-[#D4AF37]">Status:</span>{' '}
                  {v.status?.label ?? 'unknown'}
                </p>
                <p className="text-[#F3F4FF]">
                  <span className="font-mono text-[#D4AF37]">Teams:</span>{' '}
                  {(v.teams ?? v.affiliations).join(', ')}
                </p>
                <p className="text-[#F3F4FF]">
                  <span className="font-mono text-[#D4AF37]">Appearances:</span>{' '}
                  {(v.appearanceIds ?? []).length} title(s)
                </p>
              </div>
            </div>

            <Link
              href={`/characters/${v.slug}`}
              className="min-h-[42px] px-4 inline-flex items-center justify-between rounded-full cv-btn-accent text-xs font-medium"
            >
              <span>Inspect Variant Dossier</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </GlassPanel>
        ))}
      </div>
    </div>
  );
}
