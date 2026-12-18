'use client';

import React, { useMemo, useState } from 'react';
import { Check, ListChecks } from 'lucide-react';
import type { Character, TimelineEvent, Title } from '@/data/schema';
import { buildWatchOrder, type WatchOrderMode } from '@/lib/data/watchOrder';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';

const MODES: Array<{ id: WatchOrderMode; label: string; desc: string }> = [
  { id: 'release', label: 'Release Order', desc: 'Theatrical & Disney+ debut sequence' },
  { id: 'chronological', label: 'Chronological', desc: 'In-universe timeline order' },
  { id: 'phase', label: 'Phase & Saga', desc: 'Grouped Phase 1 through Phase 7' },
  { id: 'character', label: 'Character Path', desc: 'Everything about one character' },
  { id: 'minimum-viable', label: 'Minimum Viable', desc: 'Essential Saga turning-point path' },
  { id: 'skip-safe', label: 'Skip-Safe Films', desc: 'Core films + essential crossover series' },
];

export function WatchOrderClient({
  titles,
  events,
  characters,
}: {
  titles: Title[];
  events: TimelineEvent[];
  characters: Character[];
}) {
  const watchedTitleIds = useCinemaverseStore((s) => s.watchedTitleIds);
  const toggleWatchedTitle = useCinemaverseStore((s) => s.toggleWatchedTitle);
  const unlockSecret = useCinemaverseStore((s) => s.unlockSecret);

  const [mode, setMode] = useState<WatchOrderMode>('chronological');
  const [characterSlug, setCharacterSlug] = useState('loki');
  const [includeLegacy, setIncludeLegacy] = useState(false);

  const steps = useMemo(
    () =>
      buildWatchOrder(titles, events, characters, {
        mode,
        characterSlug,
        includeLegacy,
      }),
    [characterSlug, characters, events, includeLegacy, mode, titles]
  );

  const completedInPath = steps.filter((s) => watchedTitleIds.includes(s.title.id)).length;
  const pct = steps.length > 0 ? Math.round((completedInPath / steps.length) * 100) : 0;

  const handleToggle = (id: string) => {
    const nextCount = watchedTitleIds.includes(id)
      ? watchedTitleIds.length - 1
      : watchedTitleIds.length + 1;
    toggleWatchedTitle(id);
    if (nextCount >= 10) {
      unlockSecret('secret-marvel-watch-order-10');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-24 pb-16 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
            Guided Viewing Engine
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] text-[#F3F4FF]">
            Watch-Order Engine
          </h1>
          <p className="mt-2 max-w-2xl text-[#9EA3C7]">
            Generate tailored viewing checklists—from strict in-universe chronology to character arcs or a Minimum Viable Saga path.
          </p>
        </div>

        <div className="px-4 py-2 rounded-full cv-glass-strong border border-[#D4AF37]/40 font-mono text-xs text-[#D4AF37]">
          Progress: {completedInPath} / {steps.length} ({pct}%)
        </div>
      </div>

      {/* Mode Selector */}
      <GlassPanel strong goldTop className="p-6 space-y-5">
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label="Watch-order mode">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={mode === m.id}
              onClick={() => setMode(m.id)}
              className={`p-3.5 rounded-2xl text-left border cursor-pointer transition-colors ${
                mode === m.id
                  ? 'cv-btn-accent'
                  : 'bg-white/5 border-white/10 text-[#9EA3C7] hover:text-[#F3F4FF]'
              }`}
            >
              <p className="font-display text-base text-[#F3F4FF]">{m.label}</p>
              <p className="mt-1 text-xs opacity-90">{m.desc}</p>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
          {mode === 'character' ? (
            <div className="flex items-center gap-3">
              <label htmlFor="wo-character" className="text-xs font-mono text-[#D4AF37]">
                Character Path:
              </label>
              <select
                id="wo-character"
                value={characterSlug}
                onChange={(e) => setCharacterSlug(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl bg-[#0A0B1E]/90 border border-white/15 text-sm text-[#F3F4FF]"
              >
                {characters.slice(0, 80).map((c) => (
                  <option key={c.slug} value={c.slug}>
                    Everything about {c.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs font-mono text-[#9EA3C7]">
              <ListChecks className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>{steps.length} titles in generated checklist</span>
            </div>
          )}

          <Button
            size="sm"
            variant={includeLegacy ? 'primary' : 'secondary'}
            onClick={() => setIncludeLegacy((v) => !v)}
          >
            {includeLegacy ? 'Including Legacy / Multiverse' : 'Core MCU Only'}
          </Button>
        </div>

        {/* Progress Bar */}
        <div className="h-2 rounded-full bg-white/10 overflow-hidden" aria-hidden="true">
          <div
            className="h-full bg-[#D4AF37] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </GlassPanel>

      {/* Checklist */}
      <div className="space-y-3">
        {steps.map((st) => {
          const done = watchedTitleIds.includes(st.title.id);
          return (
            <GlassPanel
              key={st.title.id}
              className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border ${
                done ? 'border-[#10B981]/60' : 'border-white/10'
              }`}
            >
              <div className="flex items-start gap-4">
                <span className="font-display text-2xl font-bold text-[#D4AF37]/70 w-9 shrink-0">
                  {String(st.order).padStart(2, '0')}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                    <span className="text-[#D4AF37] uppercase">{st.title.kind}</span>
                    <span className="text-[#9EA3C7]">· {st.title.releaseDate}</span>
                    {st.title.phase && <span className="text-[#9EA3C7]">· Phase {st.title.phase}</span>}
                    {st.essential && (
                      <span className="px-2 py-0.5 rounded-full bg-[#2D6BFF]/20 text-[#93C5FD]">
                        Essential
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1 font-display text-lg text-[#F3F4FF]">{st.title.name}</h2>
                  <p className="mt-0.5 text-xs text-[#9EA3C7]">{st.reason}</p>
                </div>
              </div>

              <button
                type="button"
                aria-pressed={done}
                onClick={() => handleToggle(st.title.id)}
                className={`min-h-[42px] px-4 inline-flex items-center gap-2 rounded-full text-xs font-mono border shrink-0 cursor-pointer ${
                  done
                    ? 'bg-[#10B981]/20 border-[#10B981] text-[#F3F4FF]'
                    : 'bg-white/5 border-white/15 text-[#9EA3C7] hover:text-[#F3F4FF]'
                }`}
              >
                {done && <Check className="w-4 h-4 text-[#10B981]" aria-hidden="true" />}
                <span>{done ? 'Watched' : 'Mark Watched'}</span>
              </button>
            </GlassPanel>
          );
        })}
      </div>
    </div>
  );
}
