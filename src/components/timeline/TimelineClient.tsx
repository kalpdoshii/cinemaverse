'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ZoomIn, ZoomOut, GitBranch, Sparkles, ArrowRight, Shield } from 'lucide-react';
import type { Branch, Character, Franchise, TimelineEvent } from '@/data/schema';
import {
  filterTimelineEvents,
  isItemInVirtualWindow,
  type TimelineFilters,
} from '@/lib/timeline/filterEvents';
import { applySpoilerShield } from '@/lib/data/spoiler';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';

const CARD_WIDTH = 240;
const TRACK_HEIGHT = 128;

export function TimelineClient({
  events,
  franchises,
  characters,
  branches = [],
  initialUniverse = 'all',
}: {
  events: TimelineEvent[];
  franchises: Franchise[];
  characters: Character[];
  branches?: Branch[];
  initialUniverse?: string;
}) {
  const activeBranchId = useCinemaverseStore((s) => s.activeBranchId);
  const setActiveBranchId = useCinemaverseStore((s) => s.setActiveBranchId);
  const spoilerShield = useCinemaverseStore((s) => s.spoilerShield);
  const watchedTitleIds = useCinemaverseStore((s) => s.watchedTitleIds);
  const unlockSecret = useCinemaverseStore((s) => s.unlockSecret);

  const [viewMode, setViewMode] = useState<'both' | 'map' | 'timeline'>('both');
  const [filters, setFilters] = useState<TimelineFilters>({
    universe: initialUniverse,
    eventType: 'all',
    era: 'all',
    character: 'all',
    kind: 'all',
  });
  const [zoom, setZoom] = useState(1);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(1100);
  const [activeEvent, setActiveEvent] = useState<TimelineEvent | null>(null);

  const scrollerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startScroll: number }>({
    active: false,
    startX: 0,
    startScroll: 0,
  });

  const eras = useMemo(() => Array.from(new Set(events.map((e) => e.era))).sort(), [events]);
  const eventTypes = useMemo(
    () => Array.from(new Set(events.map((e) => e.eventType))).sort(),
    [events]
  );

  const filteredEvents = useMemo(() => {
    const base = filterTimelineEvents(events, filters);
    if (!activeBranchId) return base;
    return base.filter((ev) => (ev.branchId ?? ev.trackId) === activeBranchId);
  }, [activeBranchId, events, filters]);

  const trackOrder = useMemo(() => {
    const map = new Map<string, { label: string; accent: string; isBranch: boolean }>();
    const franchiseBySlug = new Map(franchises.map((f) => [f.slug, f]));
    const branchById = new Map(branches.map((b) => [b.id, b]));
    filteredEvents.forEach((ev) => {
      const tid = ev.branchId ?? ev.trackId;
      if (!map.has(tid)) {
        const f = franchiseBySlug.get(ev.franchise);
        const b = branchById.get(tid);
        map.set(tid, {
          label: b?.name ?? (ev.branchOf ? `${f?.name ?? ev.franchise} (Branch)` : (f?.name ?? ev.franchise)),
          accent:
            b?.kind === 'pruned'
              ? '#F59E0B'
              : b?.kind === 'nexus'
                ? '#D4AF37'
                : (f?.theme.accent ?? '#2D6BFF'),
          isBranch: Boolean(ev.branchOf || (b && b.kind !== 'sacred')),
        });
      }
    });
    return Array.from(map.entries());
  }, [branches, filteredEvents, franchises]);

  const totalWidth = Math.max(960, filteredEvents.length * 290 * zoom + 220);
  const totalHeight = Math.max(240, trackOrder.length * TRACK_HEIGHT + 40);

  const positionedNodes = useMemo(() => {
    const trackIndexMap = new Map(trackOrder.map(([id], idx) => [id, idx]));
    return filteredEvents.map((ev, idx) => {
      const x = 140 + idx * 270 * zoom;
      const trackIdx = trackIndexMap.get(ev.branchId ?? ev.trackId) ?? 0;
      const y = 26 + trackIdx * TRACK_HEIGHT;
      return { ev, x, y, trackIdx };
    });
  }, [filteredEvents, trackOrder, zoom]);

  const visibleNodes = useMemo(
    () =>
      positionedNodes.filter((n) =>
        isItemInVirtualWindow(n.x, CARD_WIDTH, {
          scrollLeft,
          viewportWidth,
          overscan: 320,
        })
      ),
    [positionedNodes, scrollLeft, viewportWidth]
  );

  const handleScroll = () => {
    if (!scrollerRef.current) return;
    setScrollLeft(scrollerRef.current.scrollLeft);
    setViewportWidth(scrollerRef.current.clientWidth);
  };

  const scrollByDelta = (delta: number) => {
    scrollerRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const selectBranch = (branchId: string | null) => {
    setActiveBranchId(branchId);
    if (branchId && branchId !== 'sacred-timeline') {
      unlockSecret('secret-marvel-nexus-branch');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-24 pb-16 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
            Module D · Multiverse Map & Chronology ({filteredEvents.length} Events)
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] text-[#F3F4FF]">
            Multiverse Timeline
          </h1>
          <p className="mt-2 max-w-2xl text-[#9EA3C7]">
            Inspect the Sacred Timeline, TVA-pruned branches, and Nexus realities. Click any branch on the Multiverse Map to filter the observatory.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['both', 'map', 'timeline'] as const).map((m) => (
            <Button
              key={m}
              size="sm"
              variant={viewMode === m ? 'primary' : 'secondary'}
              onClick={() => setViewMode(m)}
            >
              {m === 'both' ? 'Map + Timeline' : m === 'map' ? 'Multiverse Map' : 'Timeline Only'}
            </Button>
          ))}
        </div>
      </div>

      {/* Multiverse Branch Map */}
      {viewMode !== 'timeline' && branches.length > 0 && (
        <GlassPanel strong goldTop className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
                Temporal Loom & Branch Nodes
              </p>
              <h2 className="font-display text-xl text-[#F3F4FF]">
                Sacred Timeline & Alternate Branches
              </h2>
            </div>
            {activeBranchId && (
              <Button size="sm" variant="gold" onClick={() => selectBranch(null)}>
                Reset Branch Filter
              </Button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {branches.map((br) => {
              const count = events.filter((e) => (e.branchId ?? e.trackId) === br.id).length;
              const selected = activeBranchId === br.id;
              return (
                <button
                  key={br.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => selectBranch(selected ? null : br.id)}
                  className={cn(
                    'p-4 rounded-2xl text-left border transition-all cursor-pointer flex flex-col justify-between gap-2',
                    selected
                      ? 'cv-btn-accent'
                      : 'bg-white/5 border-white/10 hover:border-[#D4AF37]/60'
                  )}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span
                      className={
                        br.kind === 'pruned'
                          ? 'text-[#F59E0B]'
                          : br.kind === 'sacred'
                            ? 'text-[#38BDF8]'
                            : 'text-[#D4AF37]'
                      }
                    >
                      {br.kind.toUpperCase()}
                    </span>
                    <span className="text-[#9EA3C7]">{count} events</span>
                  </div>
                  <p className="font-display text-base text-[#F3F4FF]">{br.name}</p>
                  {br.description && (
                    <p className="text-xs text-[#9EA3C7] line-clamp-2">{br.description}</p>
                  )}
                </button>
              );
            })}
          </div>
        </GlassPanel>
      )}

      {/* Filters */}
      <GlassPanel className="p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <select
          aria-label="Filter timeline by universe"
          value={filters.universe}
          onChange={(e) => setFilters((f) => ({ ...f, universe: e.target.value }))}
          className="min-h-[44px] px-3 rounded-xl bg-[#0A0B1E]/85 border border-white/15 text-sm text-[#F3F4FF]"
        >
          <option value="all">All Universes</option>
          {franchises.map((fr) => (
            <option key={fr.slug} value={fr.slug}>
              {fr.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter timeline by reality kind"
          value={filters.kind}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              kind: e.target.value as TimelineFilters['kind'],
            }))
          }
          className="min-h-[44px] px-3 rounded-xl bg-[#0A0B1E]/85 border border-white/15 text-sm text-[#F3F4FF]"
        >
          <option value="all">All Realities</option>
          <option value="canon">Canon Only</option>
          <option value="alternate">Alternate Branches</option>
          <option value="crossover">Crossovers Only</option>
        </select>

        <select
          aria-label="Filter timeline by event type"
          value={filters.eventType}
          onChange={(e) => setFilters((f) => ({ ...f, eventType: e.target.value }))}
          className="min-h-[44px] px-3 rounded-xl bg-[#0A0B1E]/85 border border-white/15 text-sm text-[#F3F4FF]"
        >
          <option value="all">All Event Types</option>
          {eventTypes.map((et) => (
            <option key={et} value={et}>
              {et}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter timeline by era"
          value={filters.era}
          onChange={(e) => setFilters((f) => ({ ...f, era: e.target.value }))}
          className="min-h-[44px] px-3 rounded-xl bg-[#0A0B1E]/85 border border-white/15 text-sm text-[#F3F4FF]"
        >
          <option value="all">All Eras</option>
          {eras.map((er) => (
            <option key={er} value={er}>
              {er}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter timeline by character"
          value={filters.character}
          onChange={(e) => setFilters((f) => ({ ...f, character: e.target.value }))}
          className="min-h-[44px] px-3 rounded-xl bg-[#0A0B1E]/85 border border-white/15 text-sm text-[#F3F4FF]"
        >
          <option value="all">All Characters</option>
          {characters.slice(0, 100).map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </GlassPanel>

      {viewMode !== 'map' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByDelta(-380)}
                className="min-h-[40px] px-3.5 rounded-full cv-glass border border-white/15 text-xs font-mono text-[#F3F4FF] cursor-pointer"
              >
                ← Earlier
              </button>
              <button
                type="button"
                onClick={() => scrollByDelta(380)}
                className="min-h-[40px] px-3.5 rounded-full cv-glass border border-white/15 text-xs font-mono text-[#F3F4FF] cursor-pointer"
              >
                Later →
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))}
                aria-label="Zoom out timeline"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full cv-glass border border-white/15 text-[#F3F4FF] cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="font-mono text-xs text-[#D4AF37]">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))}
                aria-label="Zoom in timeline"
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full cv-glass border border-white/15 text-[#F3F4FF] cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div
              role="img"
              aria-label="Timeline minimap"
              className="relative h-8 w-full sm:w-72 rounded-lg cv-glass border border-white/15 overflow-hidden"
            >
              {positionedNodes.map(({ ev, x }) => (
                <span
                  key={`mini-${ev.id}`}
                  style={{ left: `${(x / totalWidth) * 100}%` }}
                  className={cn(
                    'absolute top-2 w-1 h-4 rounded-full',
                    ev.kind === 'crossover'
                      ? 'bg-[#D4AF37]'
                      : ev.kind === 'alternate'
                        ? 'bg-[#8B4DFF]'
                        : 'bg-[#2D6BFF]'
                  )}
                />
              ))}
              <div
                style={{
                  left: `${(scrollLeft / totalWidth) * 100}%`,
                  width: `${Math.min(100, (viewportWidth / totalWidth) * 100)}%`,
                }}
                className="absolute inset-y-0 border border-[#D4AF37] bg-[#D4AF37]/10 pointer-events-none"
              />
            </div>
          </div>

          <div
            ref={scrollerRef}
            tabIndex={0}
            role="region"
            aria-label="Horizontal Multiverse Timeline"
            onScroll={handleScroll}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') scrollByDelta(260);
              if (e.key === 'ArrowLeft') scrollByDelta(-260);
            }}
            onMouseDown={(e) => {
              if ((e.target as HTMLElement).closest('button')) return;
              dragRef.current = {
                active: true,
                startX: e.clientX,
                startScroll: scrollerRef.current?.scrollLeft ?? 0,
              };
            }}
            onMouseMove={(e) => {
              if (!dragRef.current.active || !scrollerRef.current) return;
              scrollerRef.current.scrollLeft =
                dragRef.current.startScroll - (e.clientX - dragRef.current.startX);
            }}
            onMouseUp={() => {
              dragRef.current.active = false;
            }}
            onMouseLeave={() => {
              dragRef.current.active = false;
            }}
            className="relative overflow-x-auto rounded-3xl cv-glass-strong border border-white/15 cursor-grab active:cursor-grabbing"
          >
            <div
              className="relative"
              style={{ width: `${totalWidth}px`, height: `${totalHeight}px` }}
            >
              {trackOrder.map(([trackId, info], idx) => (
                <div
                  key={trackId}
                  style={{ top: `${26 + idx * TRACK_HEIGHT + 44}px` }}
                  className="absolute inset-x-0 flex items-center pointer-events-none"
                >
                  <div
                    className="w-full h-[2px] opacity-35"
                    style={{
                      background: info.isBranch
                        ? `repeating-linear-gradient(90deg, ${info.accent}, ${info.accent} 6px, transparent 6px, transparent 12px)`
                        : info.accent,
                    }}
                  />
                  <span className="sticky left-3 px-2.5 py-0.5 rounded-full bg-[#030308]/90 border border-white/15 text-[11px] font-mono text-[#9EA3C7] whitespace-nowrap">
                    {info.label}
                  </span>
                </div>
              ))}

              <svg
                width={totalWidth}
                height={totalHeight}
                className="absolute inset-0 pointer-events-none"
                aria-hidden="true"
              >
                {positionedNodes.map(({ ev, x, y }) => {
                  if (ev.kind === 'crossover') {
                    return (
                      <line
                        key={`cross-${ev.id}`}
                        x1={x + CARD_WIDTH / 2}
                        y1={0}
                        x2={x + CARD_WIDTH / 2}
                        y2={totalHeight}
                        stroke="#D4AF37"
                        strokeWidth="1.5"
                        strokeDasharray="5 5"
                        opacity="0.55"
                      />
                    );
                  }
                  if (ev.branchOf) {
                    const parentIdx = trackOrder.findIndex(([id]) => id === ev.branchOf);
                    if (parentIdx >= 0) {
                      const py = 26 + parentIdx * TRACK_HEIGHT + 44;
                      const cy = y + 44;
                      return (
                        <path
                          key={`branch-${ev.id}`}
                          d={`M ${x - 70} ${py} C ${x - 25} ${py}, ${x - 35} ${cy}, ${x} ${cy}`}
                          fill="none"
                          stroke="#8B4DFF"
                          strokeWidth="2"
                          strokeDasharray="6 4"
                        />
                      );
                    }
                  }
                  return null;
                })}
              </svg>

              {visibleNodes.map(({ ev, x, y }) => {
                const shielded = applySpoilerShield(
                  ev.summary,
                  ev.spoilerTier,
                  spoilerShield,
                  ev.titleIds ?? [],
                  watchedTitleIds
                );
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setActiveEvent(ev)}
                    style={{ left: `${x}px`, top: `${y}px`, width: `${CARD_WIDTH}px` }}
                    className={cn(
                      'absolute text-left rounded-2xl p-3.5 cv-glass border transition-all cursor-pointer hover:border-[#D4AF37]',
                      ev.kind === 'crossover'
                        ? 'border-[#D4AF37]/70 shadow-[0_0_24px_-8px_rgba(212,175,55,0.65)]'
                        : ev.kind === 'alternate'
                          ? 'border-[#8B4DFF]/60'
                          : 'border-white/15'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="text-[#D4AF37] truncate">{ev.inUniverseDate}</span>
                      {shielded.redacted ? (
                        <Shield className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-label="Spoiler shielded" />
                      ) : ev.kind === 'crossover' ? (
                        <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                      ) : ev.kind === 'alternate' ? (
                        <GitBranch className="w-3.5 h-3.5 text-[#8B4DFF] shrink-0" aria-hidden="true" />
                      ) : null}
                    </div>
                    <p className="mt-1 font-display text-sm font-semibold text-[#F3F4FF] line-clamp-1">
                      {ev.title}
                    </p>
                    <p className="mt-1 text-xs text-[#9EA3C7] line-clamp-2">{shielded.text}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      <Dialog
        open={Boolean(activeEvent)}
        onClose={() => setActiveEvent(null)}
        title={activeEvent?.title ?? ''}
        description={
          activeEvent
            ? `${activeEvent.franchise.toUpperCase()} · ${activeEvent.era} · ${activeEvent.branchId ?? activeEvent.trackId}`
            : undefined
        }
      >
        {activeEvent && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/5 p-3 border border-white/10">
                <p className="font-mono text-[11px] uppercase text-[#D4AF37]">In-Universe Date</p>
                <p className="mt-1 text-sm font-medium text-[#F3F4FF]">
                  {activeEvent.inUniverseDate}
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-3 border border-white/10">
                <p className="font-mono text-[11px] uppercase text-[#9EA3C7]">Release Reference</p>
                <p className="mt-1 text-sm font-medium text-[#F3F4FF]">
                  {activeEvent.releaseRef ?? 'Archival'}
                </p>
              </div>
            </div>

            <p className="text-sm text-[#F3F4FF] leading-relaxed">
              {
                applySpoilerShield(
                  activeEvent.summary,
                  activeEvent.spoilerTier,
                  spoilerShield,
                  activeEvent.titleIds ?? [],
                  watchedTitleIds
                ).text
              }
            </p>

            {activeEvent.crossoverWith && activeEvent.crossoverWith.length > 0 && (
              <div className="rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/40 p-3 text-xs text-[#F3F4FF]">
                Crossover Convergence Threads: {activeEvent.crossoverWith.join(', ')}
              </div>
            )}

            <div>
              <p className="font-mono text-xs uppercase text-[#9EA3C7] mb-2">
                Involved Characters
              </p>
              <div className="flex flex-wrap gap-2">
                {activeEvent.characters.map((slug) => {
                  const char = characters.find((c) => c.slug === slug);
                  return (
                    <Link
                      key={slug}
                      href={`/characters/${slug}`}
                      onClick={() => setActiveEvent(null)}
                      className="min-h-[38px] px-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs text-[#F3F4FF]"
                    >
                      <span>{char?.name ?? slug}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
