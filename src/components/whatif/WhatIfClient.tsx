'use client';

import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import { Copy, Download, GitBranch, Sparkles, Check, Search } from 'lucide-react';
import type { Character, Franchise, TimelineEvent, WhatIfTemplate } from '@/data/schema';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { useAnnouncer } from '@/lib/a11y/AnnouncerProvider';

interface GeneratedStory {
  id: string;
  title: string;
  franchise: string;
  divergence: string;
  variable: string;
  source: 'authored-template' | 'llm-assisted';
  label: 'Fan Fiction / Hypothetical';
  beats: Array<{ mood: string; text: string }>;
}

const VARIABLES = [
  'never meets',
  'changes sides',
  'survives',
  'keeps secret',
  'allies early',
];

export function WhatIfClient({
  franchises,
  characters,
  events,
  templates,
  initialUniverse,
}: {
  franchises: Franchise[];
  characters: Character[];
  events: TimelineEvent[];
  templates: WhatIfTemplate[];
  initialUniverse?: string;
}) {
  const incrementWhatIfRuns = useCinemaverseStore((s) => s.incrementWhatIfRuns);
  const saveWhatIfRun = useCinemaverseStore((s) => s.saveWhatIfRun);
  const whatIfRuns = useCinemaverseStore((s) => s.progress.whatIfRuns);
  const unlockAchievement = useCinemaverseStore((s) => s.unlockAchievement);
  const unlockSecret = useCinemaverseStore((s) => s.unlockSecret);
  const { announce } = useAnnouncer();

  const [selectedFranchise, setSelectedFranchise] = useState(
    initialUniverse && franchises.some((f) => f.slug === initialUniverse)
      ? initialUniverse
      : franchises[0]?.slug ?? 'mcu'
  );
  const [charQuery, setCharQuery] = useState('');

  const universeChars = useMemo(
    () => characters.filter((c) => c.franchise === selectedFranchise),
    [characters, selectedFranchise]
  );

  const visibleChars = useMemo(() => {
    const q = charQuery.trim().toLowerCase();
    const filtered = q
      ? universeChars.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.aliases.some((a) => a.toLowerCase().includes(q))
        )
      : universeChars;
    return filtered.slice(0, 24);
  }, [charQuery, universeChars]);

  const universeEvents = useMemo(
    () => events.filter((e) => e.franchise === selectedFranchise).slice(0, 32),
    [events, selectedFranchise]
  );

  const universeTemplate = useMemo(
    () => templates.find((t) => t.franchise === selectedFranchise) ?? templates[0]!,
    [selectedFranchise, templates]
  );

  const [selectedChars, setSelectedChars] = useState<string[]>(() =>
    universeChars[0] ? [universeChars[0].name] : ['Hero']
  );
  const [divergence, setDivergence] = useState(universeTemplate.divergence);
  const [variable, setVariable] = useState(VARIABLES[0]!);
  const [story, setStory] = useState<GeneratedStory | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleUniverseChange = (slug: string) => {
    setSelectedFranchise(slug);
    setCharQuery('');
    const firstChar = characters.find((c) => c.franchise === slug);
    setSelectedChars(firstChar ? [firstChar.name] : ['Traveler']);
    const tmpl = templates.find((t) => t.franchise === slug);
    if (tmpl) setDivergence(tmpl.divergence);
    setStory(null);
  };

  const toggleCharacter = (name: string) => {
    setSelectedChars((prev) => {
      if (prev.includes(name)) {
        return prev.length > 1 ? prev.filter((n) => n !== name) : prev;
      }
      if (prev.length >= 3) return [...prev.slice(1), name];
      return [...prev, name];
    });
  };

  const synthesize = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/what-if', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          franchise: selectedFranchise,
          characters: selectedChars,
          divergence,
          variable,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        story?: GeneratedStory;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.story) {
        setErrorMsg(json.error ?? 'Could not synthesize branch.');
      } else {
        setStory(json.story);
        incrementWhatIfRuns();
        saveWhatIfRun({
          id: json.story.id,
          title: json.story.title,
          franchise: selectedFranchise,
          divergence,
          variable,
          createdAt: new Date().toISOString(),
        });
        unlockAchievement('ach-whatif-author');
        if (selectedFranchise === 'mcu') {
          unlockSecret('secret-marvel-whatif-nexus');
        }
        if (whatIfRuns + 1 >= 2) {
          unlockSecret('secret-whatif-paradox');
        }
        announce(`Synthesized hypothetical branch: ${json.story.title}`);
      }
    } catch {
      setErrorMsg('Network interruption while synthesizing branch.');
    } finally {
      setLoading(false);
    }
  };

  const copyShareLink = async () => {
    if (!story) return;
    const url = new URL(window.location.href);
    url.searchParams.set('universe', selectedFranchise);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const downloadCard = () => {
    if (!story) return;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="480" viewBox="0 0 900 480">
      <rect width="900" height="480" fill="#030308"/>
      <rect x="24" y="24" width="852" height="432" rx="24" fill="#12143A" stroke="#D4AF37" stroke-width="2"/>
      <text x="56" y="72" fill="#D4AF37" font-family="monospace" font-size="14">FAN FICTION / HYPOTHETICAL · ${story.franchise.toUpperCase()}</text>
      <text x="56" y="122" fill="#F3F4FF" font-family="Georgia, serif" font-size="28">${story.title.replace(/&/g, '&amp;')}</text>
      <text x="56" y="164" fill="#9EA3C7" font-family="sans-serif" font-size="16">Divergence: ${story.divergence.replace(/&/g, '&amp;')}</text>
      <text x="56" y="218" fill="#F3F4FF" font-family="sans-serif" font-size="15">1. ${story.beats[0]?.text.slice(0, 92).replace(/&/g, '&amp;')}...</text>
      <text x="56" y="264" fill="#F3F4FF" font-family="sans-serif" font-size="15">2. ${story.beats[1]?.text.slice(0, 92).replace(/&/g, '&amp;')}...</text>
      <text x="56" y="310" fill="#F3F4FF" font-family="sans-serif" font-size="15">3. ${story.beats[2]?.text.slice(0, 92).replace(/&/g, '&amp;')}...</text>
      <text x="56" y="422" fill="#9EA3C7" font-family="monospace" font-size="12">CINEMAVERSE — Beyond the Screen (Unofficial Fan Observatory)</text>
    </svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `cinemaverse-whatif-${selectedFranchise}.svg`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-24 pb-16 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
            Module F · Speculative Branch Engine
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] text-[#F3F4FF]">
            What-If Machine
          </h1>
          <p className="mt-2 max-w-2xl text-[#9EA3C7]">
            Select a universe, choose up to three characters, bend a turning point, and inspect an alternate timeline branch.
          </p>
        </div>

        <span className="px-3.5 py-1.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/50 font-mono text-xs text-[#D4AF37]">
          Fan Fiction / Hypothetical
        </span>
      </div>

      {/* 4-Step Guided Flow */}
      <GlassPanel strong goldTop className="p-6 sm:p-8 space-y-7">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Step 1: Universe */}
          <div className="space-y-2">
            <label htmlFor="wif-universe" className="font-mono text-xs uppercase text-[#D4AF37]">
              1 · Choose Universe
            </label>
            <select
              id="wif-universe"
              value={selectedFranchise}
              onChange={(e) => handleUniverseChange(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#0A0B1E]/90 border border-white/15 text-sm text-[#F3F4FF]"
            >
              {franchises.map((f) => (
                <option key={f.slug} value={f.slug}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          {/* Step 4: Variable */}
          <div className="space-y-2">
            <label htmlFor="wif-variable" className="font-mono text-xs uppercase text-[#D4AF37]">
              4 · Divergence Variable
            </label>
            <select
              id="wif-variable"
              value={variable}
              onChange={(e) => setVariable(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#0A0B1E]/90 border border-white/15 text-sm text-[#F3F4FF]"
            >
              {VARIABLES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Step 2: Characters */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-xs uppercase text-[#D4AF37]">
              2 · Choose Characters (1–3 of {universeChars.length})
            </p>
            {universeChars.length > 16 && (
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#9EA3C7] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <label htmlFor="wif-char-search" className="sr-only">
                  Filter characters for What-If branch
                </label>
                <input
                  id="wif-char-search"
                  type="text"
                  value={charQuery}
                  onChange={(e) => setCharQuery(e.target.value)}
                  placeholder="Filter characters..."
                  className="min-h-[36px] pl-8 pr-3 rounded-full bg-[#0A0B1E]/90 border border-white/15 text-xs text-[#F3F4FF] placeholder:text-[#9EA3C7]"
                />
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {visibleChars.map((c) => {
              const active = selectedChars.includes(c.name);
              return (
                <button
                  key={c.slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleCharacter(c.name)}
                  className={`min-h-[42px] px-4 rounded-full text-sm border cursor-pointer transition-colors ${
                    active
                      ? 'cv-btn-accent'
                      : 'bg-white/5 border-white/15 text-[#9EA3C7] hover:text-[#F3F4FF]'
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
          <p className="text-xs font-mono text-[#9EA3C7]">
            Active subjects: <span className="text-[#F3F4FF]">{selectedChars.join(' · ')}</span>
          </p>
        </div>

        {/* Step 3: Divergence Point */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="wif-divergence" className="font-mono text-xs uppercase text-[#D4AF37]">
              3 · Divergence Point
            </label>
            {universeEvents.length > 0 && (
              <select
                aria-label="Pick a verified canon turning point"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) setDivergence(e.target.value);
                }}
                className="min-h-[36px] max-w-full px-3 rounded-full bg-[#0A0B1E]/90 border border-white/15 text-xs text-[#F3F4FF]"
              >
                <option value="">Canon turning points ({universeEvents.length})...</option>
                {universeEvents.map((ev) => (
                  <option key={ev.id} value={`${ev.title} (${ev.inUniverseDate})`}>
                    {ev.inUniverseDate} — {ev.title}
                  </option>
                ))}
              </select>
            )}
          </div>
          <input
            id="wif-divergence"
            type="text"
            value={divergence}
            onChange={(e) => setDivergence(e.target.value)}
            maxLength={140}
            className="w-full min-h-[44px] px-4 rounded-xl bg-[#0A0B1E]/90 border border-white/15 text-sm text-[#F3F4FF]"
          />
        </div>

        {errorMsg && (
          <p role="alert" className="text-sm text-[#EF4444]">
            {errorMsg}
          </p>
        )}

        <Button size="lg" onClick={synthesize} disabled={loading}>
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>{loading ? 'Weaving Branch…' : 'Synthesize Hypothetical Timeline'}</span>
        </Button>
      </GlassPanel>

      {/* Output Cinematic Story Beats */}
      {story && (
        <GlassPanel strong className="p-6 sm:p-8 space-y-6 border border-[#D4AF37]/40">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/60 font-mono text-xs text-[#D4AF37]">
                  {story.label}
                </span>
                <span className="font-mono text-xs text-[#9EA3C7]">
                  {story.franchise} · {story.source}
                </span>
              </div>
              <h2 className="mt-3 font-display text-2xl sm:text-3xl text-[#F3F4FF]">
                {story.title}
              </h2>
              <p className="mt-1 text-xs font-mono text-[#9EA3C7]">
                Point of Divergence: {story.divergence}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={copyShareLink}>
                {copied ? (
                  <Check className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{copied ? 'Link Copied' : 'Share Link'}</span>
              </Button>
              <Button size="sm" variant="gold" onClick={downloadCard}>
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Card</span>
              </Button>
            </div>
          </div>

          {/* Nexus Branch Visualization */}
          <div className="rounded-2xl bg-[#030308]/75 border border-white/10 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[11px] uppercase tracking-widest text-[#D4AF37]">
                Hypothetical Branch Split
              </p>
              <Link
                href={`/timeline?universe=${encodeURIComponent(selectedFranchise)}`}
                className="font-mono text-xs text-[#2D6BFF] hover:underline"
              >
                Open in Multiverse Map →
              </Link>
            </div>
            <svg viewBox="0 0 640 90" className="w-full h-20" role="img" aria-label="Visual branch diagram from Sacred Spine to Hypothetical Divergence">
              <line x1="20" y1="24" x2="620" y2="24" stroke="#2D6BFF" strokeWidth="3" strokeOpacity="0.6" />
              <path d="M 180 24 C 240 24, 255 68, 320 68 L 620 68" fill="none" stroke="#8B4DFF" strokeWidth="3" />
              <circle cx="180" cy="24" r="7" fill="#D4AF37" />
              <circle cx="480" cy="68" r="6" fill="#8B4DFF" />
              <text x="20" y="14" fill="#9EA3C7" fontSize="10" fontFamily="monospace">SACRED SPINE</text>
              <text x="192" y="14" fill="#D4AF37" fontSize="10" fontFamily="monospace">NEXUS SPLIT</text>
              <text x="326" y="58" fill="#C4B5FD" fontSize="10" fontFamily="monospace">
                FAN FICTION / HYPOTHETICAL ({story.variable.toUpperCase()})
              </text>
            </svg>
          </div>

          <div className="space-y-4 relative pl-6 border-l-2 border-[#8B4DFF]/50">
            {story.beats.map((beat, idx) => (
              <div key={idx} className="relative rounded-2xl bg-white/5 p-5 border border-white/10">
                <span
                  aria-hidden="true"
                  className="absolute -left-[33px] top-6 w-4 h-4 rounded-full bg-[#8B4DFF] border-2 border-[#030308]"
                />
                <p className="font-mono text-xs uppercase tracking-wider text-[#D4AF37] flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
                  Beat {idx + 1} · {beat.mood}
                </p>
                <p className="mt-2 text-base text-[#F3F4FF] leading-relaxed">{beat.text}</p>
              </div>
            ))}
          </div>
        </GlassPanel>
      )}
    </div>
  );
}
