'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Search,
  Sparkles,
  ArrowRight,
  Film,
  Users,
  GitBranch,
  Gem,
  ListChecks,
  Layers,
  Shield,
  UserCircle2,
  X,
} from 'lucide-react';
import { useCinemaverseTransition } from './TransitionProvider';
import { cn } from '@/lib/utils/cn';

interface PaletteResult {
  id: string;
  kind: string;
  title: string;
  subtitle: string;
  href: string;
}

const QUICK_ROUTES: PaletteResult[] = [
  { id: 'nav:watch-order', kind: 'module', title: 'Watch-Order Engine', subtitle: 'Release, Chronological, Phase, Character & MVO checklists', href: '/watch-order' },
  { id: 'nav:stones', kind: 'module', title: 'Infinity Stones Tracker', subtitle: 'Journey of all 6 Stones across titles & wielders', href: '/stones' },
  { id: 'nav:phases', kind: 'module', title: 'Phase & Saga Explorer', subtitle: 'Phases 1–7 narrative rails & milestone highlights', href: '/phases' },
  { id: 'nav:matrix', kind: 'module', title: 'Appearance Matrix', subtitle: 'Character × Title crossover heatmap & accessible table', href: '/matrix' },
  { id: 'nav:variants', kind: 'module', title: 'Variant Explorer', subtitle: 'Loki, Spider-Man, Kang & What If…? variants side by side', href: '/variants' },
  { id: 'nav:postcredits', kind: 'module', title: 'Post-Credit Scene Vault', subtitle: 'Spoiler-gated mid & post-credit archive', href: '/post-credits' },
  { id: 'nav:profile', kind: 'module', title: 'Personal Observatory Profile', subtitle: 'Watch progress, secrets, Arena stats & saved runs', href: '/profile' },
];

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { navigateWithTransition } = useCinemaverseTransition();
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState('all');
  const [results, setResults] = useState<PaletteResult[]>(QUICK_ROUTES);
  const [activeIdx, setActiveIdx] = useState(0);
  const [loading, setLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const workerRef = useRef<Worker | null>(null);
  const reqIdRef = useRef(0);

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  useEffect(() => {
    if (!open || typeof Worker === 'undefined') return;
    if (!workerRef.current) {
      try {
        workerRef.current = new Worker(
          new URL('../../workers/search.worker.ts', import.meta.url)
        );
        workerRef.current.onmessage = (
          e: MessageEvent<{ requestId: number; results: PaletteResult[] }>
        ) => {
          if (e.data.requestId === reqIdRef.current) {
            setResults(e.data.results);
            setActiveIdx(0);
            setLoading(false);
          }
        };
      } catch {
        workerRef.current = null;
      }
    }
  }, [open]);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  const dispatchSearch = (nextQuery: string, nextKind: string) => {
    const q = nextQuery.trim();
    if (!q && nextKind === 'all') {
      setLoading(false);
      setActiveIdx(0);
      return;
    }

    const id = ++reqIdRef.current;
    setLoading(true);

    if (workerRef.current) {
      workerRef.current.postMessage({ requestId: id, query: q, kind: nextKind });
    } else {
      // Main-thread lightweight fallback if Web Workers unavailable
      void fetch('/data/marvel/search-docs.json')
        .then((r) => r.json())
        .then((docs: PaletteResult[]) => {
          if (id !== reqIdRef.current) return;
          const lower = q.toLowerCase();
          const filtered = docs
            .filter(
              (d) =>
                (nextKind === 'all' || d.kind === nextKind) &&
                (!lower || `${d.title} ${d.subtitle}`.toLowerCase().includes(lower))
            )
            .slice(0, 18);
          setResults(filtered);
          setActiveIdx(0);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  };

  const selectItem = (item: PaletteResult) => {
    onClose();
    navigateWithTransition(item.href, {
      kind: item.href.startsWith('/universes/') ? 'portal' : 'wipe',
      label: item.title,
    });
  };

  if (!open) return null;

  const displayedResults = !query.trim() && kindFilter === 'all' ? QUICK_ROUTES : results;
  const activeItem = displayedResults[activeIdx] ?? displayedResults[0];

  const getIcon = (kind: string) => {
    switch (kind) {
      case 'title':
        return Film;
      case 'character':
        return Users;
      case 'actor':
        return UserCircle2;
      case 'event':
        return GitBranch;
      case 'artifact':
        return Gem;
      case 'module':
        return Layers;
      default:
        return Sparkles;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[85] flex items-start justify-center pt-[10dvh] px-4 bg-[#030308]/80 backdrop-blur-md"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Global Command Palette"
        className="w-full max-w-3xl rounded-3xl cv-glass-strong border border-[#D4AF37]/40 shadow-2xl overflow-hidden"
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            onClose();
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIdx((i) => (displayedResults.length ? (i + 1) % displayedResults.length : 0));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIdx((i) =>
              displayedResults.length ? (i - 1 + displayedResults.length) % displayedResults.length : 0
            );
          } else if (e.key === 'Enter' && activeItem) {
            e.preventDefault();
            selectItem(activeItem);
          }
        }}
      >
        {/* Search Input Row */}
        <div className="flex items-center gap-3 px-5 py-3.5 border-b border-white/10">
          <Search className="w-5 h-5 text-[#D4AF37] shrink-0" aria-hidden="true" />
          <label htmlFor="cv-cmd-input" className="sr-only">
            Search CINEMAVERSE titles, characters, actors, events, and modules
          </label>
          <input
            ref={inputRef}
            id="cv-cmd-input"
            type="text"
            value={query}
            onChange={(e) => {
              const v = e.target.value;
              setQuery(v);
              dispatchSearch(v, kindFilter);
            }}
            placeholder="Jump anywhere: Iron Man, Loki, Robert Downey Jr., Infinity Stones, Watch-Order..."
            className="flex-1 bg-transparent text-[#F3F4FF] placeholder:text-[#9EA3C7] text-sm sm:text-base outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-full border border-white/15 text-[#9EA3C7] hover:text-[#F3F4FF] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 px-5 py-2.5 border-b border-white/10 bg-[#0A0B1E]/60">
          {[
            ['all', 'All'],
            ['character', 'Characters'],
            ['title', 'Titles'],
            ['actor', 'Actors'],
            ['event', 'Events'],
            ['artifact', 'Artifacts'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setKindFilter(id!);
                dispatchSearch(query, id!);
              }}
              className={cn(
                'px-3 py-1 rounded-full text-xs font-mono cursor-pointer transition-colors',
                kindFilter === id
                  ? 'cv-btn-accent'
                  : 'text-[#9EA3C7] hover:text-[#F3F4FF] bg-white/5'
              )}
            >
              {label}
            </button>
          ))}
          <span className="ml-auto font-mono text-[11px] text-[#9EA3C7]">
            {loading ? 'Indexing…' : `${displayedResults.length} matches · Esc`}
          </span>
        </div>

        {/* Results + Preview Split */}
        <div className="grid md:grid-cols-5 max-h-[54dvh]">
          <ul
            role="listbox"
            aria-label="Command palette results"
            className="md:col-span-3 overflow-y-auto p-2 space-y-1 border-r border-white/10"
          >
            {displayedResults.length === 0 ? (
              <li className="px-4 py-8 text-center text-sm text-[#9EA3C7]">
                No matches found. Try &ldquo;Tony Stark&rdquo;, &ldquo;Loki&rdquo;, or &ldquo;Endgame&rdquo;.
              </li>
            ) : (
              displayedResults.map((item, idx) => {
                const Icon = getIcon(item.kind);
                const selected = idx === activeIdx;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => selectItem(item)}
                      className={cn(
                        'w-full px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left cursor-pointer',
                        selected ? 'bg-white/12 text-[#F3F4FF]' : 'text-[#9EA3C7] hover:bg-white/5'
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#F3F4FF] truncate">{item.title}</p>
                          <p className="text-xs text-[#9EA3C7] truncate">{item.subtitle}</p>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-70" aria-hidden="true" />
                    </button>
                  </li>
                );
              })
            )}
          </ul>

          {/* Result Preview Pane */}
          <div className="hidden md:flex md:col-span-2 p-5 flex-col justify-between bg-[#030308]/50">
            {activeItem ? (
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#D4AF37]">
                  {activeItem.kind}
                </span>
                <h3 className="mt-2 font-display text-xl text-[#F3F4FF]">{activeItem.title}</h3>
                <p className="mt-2 text-sm text-[#9EA3C7]">{activeItem.subtitle}</p>
                <p className="mt-4 font-mono text-xs text-[#2D6BFF] break-all">{activeItem.href}</p>
              </div>
            ) : (
              <p className="text-sm text-[#9EA3C7]">Select a match to preview.</p>
            )}

            <div className="pt-4 border-t border-white/10 text-[11px] font-mono text-[#9EA3C7] space-y-1">
              <p className="flex items-center gap-1.5">
                <ListChecks className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                ↑/↓ Navigate · Enter Open
              </p>
              <p className="flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[#2D6BFF]" aria-hidden="true" />
                Ctrl/Cmd + K anytime
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
