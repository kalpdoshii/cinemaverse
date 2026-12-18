'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Eye, Grid3X3 } from 'lucide-react';
import type { Actor, Character, Title } from '@/data/schema';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';

export function AppearanceMatrixClient({
  characters,
  titles,
  actors,
}: {
  characters: Character[];
  titles: Title[];
  actors: Actor[];
}) {
  const unlockSecret = useCinemaverseStore((s) => s.unlockSecret);
  const [teamFilter, setTeamFilter] = useState('all');
  const [phaseFilter, setPhaseFilter] = useState('all');
  const [actorFilter, setActorFilter] = useState('all');
  const [tableView, setTableView] = useState(false);
  const [hoveredCell, setHoveredCell] = useState<{ char: string; title: string } | null>(null);

  const teams = useMemo(
    () => Array.from(new Set(characters.flatMap((c) => c.teams ?? c.affiliations))).sort(),
    [characters]
  );

  const filteredChars = useMemo(() => {
    return characters
      .filter((c) => {
        if (teamFilter !== 'all' && !(c.teams ?? c.affiliations).includes(teamFilter)) return false;
        if (actorFilter !== 'all' && !(c.actorIds ?? []).includes(actorFilter)) return false;
        return true;
      })
      .slice(0, 32);
  }, [actorFilter, characters, teamFilter]);

  const filteredTitles = useMemo(() => {
    return titles
      .filter((t) => {
        if (phaseFilter !== 'all' && String(t.phase ?? 'other') !== phaseFilter) return false;
        return true;
      })
      .slice(0, 28);
  }, [phaseFilter, titles]);

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-24 pb-16 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
            Character × Title Crossover Grid
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] text-[#F3F4FF]">
            Appearance Matrix
          </h1>
          <p className="mt-2 max-w-2xl text-[#9EA3C7]">
            Explore crossover density across Marvel films, series, and multiverse branches. Filter by team, phase, or actor.
          </p>
        </div>

        <Button size="sm" variant="secondary" onClick={() => setTableView((v) => !v)}>
          {tableView ? <Grid3X3 className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          <span>{tableView ? 'Heatmap View' : 'Accessible Table View'}</span>
        </Button>
      </div>

      <GlassPanel className="p-4 grid gap-3 sm:grid-cols-3">
        <select
          aria-label="Filter matrix by team"
          value={teamFilter}
          onChange={(e) => {
            setTeamFilter(e.target.value);
            if (e.target.value !== 'all') unlockSecret('secret-marvel-matrix-path');
          }}
          className="min-h-[44px] px-3 rounded-xl bg-[#0A0B1E]/85 border border-white/15 text-sm text-[#F3F4FF]"
        >
          <option value="all">All Teams</option>
          {teams.slice(0, 40).map((tm) => (
            <option key={tm} value={tm}>
              {tm}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter matrix by phase"
          value={phaseFilter}
          onChange={(e) => setPhaseFilter(e.target.value)}
          className="min-h-[44px] px-3 rounded-xl bg-[#0A0B1E]/85 border border-white/15 text-sm text-[#F3F4FF]"
        >
          <option value="all">All Phases</option>
          {[1, 2, 3, 4, 5, 6].map((p) => (
            <option key={p} value={String(p)}>
              Phase {p}
            </option>
          ))}
          <option value="other">Multiverse / Legacy</option>
        </select>

        <select
          aria-label="Filter matrix by actor"
          value={actorFilter}
          onChange={(e) => setActorFilter(e.target.value)}
          className="min-h-[44px] px-3 rounded-xl bg-[#0A0B1E]/85 border border-white/15 text-sm text-[#F3F4FF]"
        >
          <option value="all">All Actors</option>
          {actors.slice(0, 80).map((ac) => (
            <option key={ac.id} value={ac.id}>
              {ac.name}
            </option>
          ))}
        </select>
      </GlassPanel>

      {hoveredCell && (
        <div className="rounded-2xl cv-glass px-4 py-2.5 text-xs font-mono text-[#D4AF37]">
          Focused Intersection: {hoveredCell.char} × {hoveredCell.title}
        </div>
      )}

      <GlassPanel strong className="p-4 overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-[#0A0B1E] p-2 text-left font-mono text-[#D4AF37] min-w-[170px]">
                Character \ Title
              </th>
              {filteredTitles.map((t) => (
                <th
                  key={t.id}
                  scope="col"
                  className="p-2 font-mono text-[10px] text-[#9EA3C7] text-center min-w-[52px]"
                  title={`${t.name} (${t.releaseDate})`}
                >
                  <span className="line-clamp-2">{t.name}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredChars.map((ch) => {
              const appSet = new Set(ch.appearanceIds ?? []);
              return (
                <tr key={ch.slug} className="border-t border-white/5">
                  <th scope="row" className="sticky left-0 z-10 bg-[#0A0B1E] p-2 text-left font-medium text-[#F3F4FF]">
                    <Link href={`/characters/${ch.slug}`} className="hover:text-[#D4AF37]">
                      {ch.name}
                    </Link>
                  </th>
                  {filteredTitles.map((t) => {
                    const appears = appSet.has(t.id);
                    return (
                      <td key={`${ch.slug}-${t.id}`} className="p-1 text-center">
                        <button
                          type="button"
                          onMouseEnter={() => setHoveredCell({ char: ch.name, title: t.name })}
                          onFocus={() => setHoveredCell({ char: ch.name, title: t.name })}
                          aria-label={`${ch.name} in ${t.name}: ${appears ? 'Appears' : 'Absent'}`}
                          className={`w-7 h-7 rounded-md inline-flex items-center justify-center transition-colors cursor-pointer ${
                            appears
                              ? 'bg-[#2D6BFF]/75 border border-[#D4AF37]/60 text-[#F3F4FF]'
                              : 'bg-white/5 text-transparent hover:bg-white/10'
                          }`}
                        >
                          {tableView ? (appears ? 'Yes' : '—') : appears ? '●' : ''}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </GlassPanel>
    </div>
  );
}
