'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowRight, Eye } from 'lucide-react';
import type { Franchise } from '@/data/schema';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';
import { HubFallback2D } from '@/components/home/HubFallback2D';
import { useCinemaverseTransition } from '@/components/layout/TransitionProvider';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';

const HubConstellationCanvas = dynamic(
  () => import('@/components/home/HubConstellationCanvas').then((m) => m.HubConstellationCanvas),
  { ssr: false }
);

export function UniverseGallery({
  items,
}: {
  items: { franchise: Franchise; charCount: number; eventCount: number; sceneCount: number }[];
}) {
  const { navigateWithTransition } = useCinemaverseTransition();
  const setActiveFranchiseSlug = useCinemaverseStore((s) => s.setActiveFranchiseSlug);
  const [selectedSlug, setSelectedSlug] = useState(items[0]?.franchise.slug ?? 'mcu');
  const [use2D, setUse2D] = useState(false);

  const franchises = items.map((i) => i.franchise);

  const enterUniverse = (f: Franchise) => {
    setActiveFranchiseSlug(f.slug);
    navigateWithTransition(`/universes/${f.slug}`, {
      kind: 'portal',
      label: f.name,
      accent: f.theme.accent,
    });
  };

  const fallback = (
    <HubFallback2D
      franchises={franchises}
      selectedSlug={selectedSlug}
      onFocusUniverse={(f) => setSelectedSlug(f.slug)}
      onEnterUniverse={enterUniverse}
    />
  );

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-24 pb-16 space-y-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
            Module B · Dimensional Portals
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] text-[#F3F4FF]">
            Universe Explorer
          </h1>
          <p className="mt-2 max-w-2xl text-[#9EA3C7]">
            Each realm carries its own portal geometry, atmospheric fog, and particle signature. Focus a node to inspect or dive straight through.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={() => setUse2D((v) => !v)}>
          <Eye className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
          <span>{use2D ? 'Show 3D Portals' : 'Accessible 2D View'}</span>
        </Button>
      </div>

      <div className="relative h-[440px] rounded-3xl overflow-hidden border border-white/15">
        {use2D ? (
          fallback
        ) : (
          <HubConstellationCanvas
            franchises={franchises}
            selectedSlug={selectedSlug}
            onFocusUniverse={(f) => setSelectedSlug(f.slug)}
            onEnterUniverse={enterUniverse}
            fallback={fallback}
          />
        )}
      </div>

      {/* Data-driven Universe Index */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map(({ franchise, charCount, eventCount, sceneCount }) => (
          <GlassPanel
            key={franchise.slug}
            strong
            className="p-6 flex flex-col justify-between border border-white/10 hover:border-[var(--cv-u-accent)] transition-colors"
            style={{ ['--cv-u-accent' as string]: franchise.theme.accent }}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider"
                  style={{ color: franchise.theme.accent }}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: franchise.theme.accent }}
                    aria-hidden="true"
                  />
                  {franchise.theme.portal.geometry} · {franchise.theme.portal.shader}
                </span>
              </div>

              <h2 className="mt-3 font-display text-2xl text-[#F3F4FF]">{franchise.name}</h2>
              <p className="mt-2 text-sm text-[#9EA3C7]">{franchise.tagline}</p>

              <div className="mt-4 flex flex-wrap gap-3 text-xs font-mono text-[#F3F4FF]/80">
                <span>{charCount} Characters</span>
                <span>·</span>
                <span>{eventCount} Events</span>
                <span>·</span>
                <span>{sceneCount} Scenes</span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
              <Link
                href={`/universes/${franchise.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  enterUniverse(franchise);
                }}
                className="min-h-[44px] px-4 inline-flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/15 text-sm font-medium text-[#F3F4FF]"
              >
                <span>Enter Universe</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </GlassPanel>
        ))}
      </div>
    </div>
  );
}
