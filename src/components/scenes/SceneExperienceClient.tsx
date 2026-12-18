'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Camera, CheckCircle2, Compass, Eye, Sparkles } from 'lucide-react';
import type { Franchise, Scene, SceneHotspot } from '@/data/schema';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { useAnnouncer } from '@/lib/a11y/AnnouncerProvider';

const SceneDioramaCanvas = dynamic(
  () => import('./SceneDioramaCanvas').then((m) => m.SceneDioramaCanvas),
  { ssr: false }
);

export function SceneExperienceClient({
  scene,
  franchise,
}: {
  scene: Scene;
  franchise: Franchise;
}) {
  const discoveredHotspots = useCinemaverseStore((s) => s.progress.discoveredHotspots);
  const recordHotspot = useCinemaverseStore((s) => s.recordHotspot);
  const unlockSecret = useCinemaverseStore((s) => s.unlockSecret);
  const unlockAchievement = useCinemaverseStore((s) => s.unlockAchievement);
  const { announce } = useAnnouncer();

  const [cameraStopIndex, setCameraStopIndex] = useState(0);
  const [activeHotspot, setActiveHotspot] = useState<SceneHotspot | null>(
    scene.hotspots[0] ?? null
  );
  const [listOnly, setListOnly] = useState(false);
  const [triviaAnswers, setTriviaAnswers] = useState<Record<string, string>>({});

  const foundInScene = scene.hotspots.filter((h) => discoveredHotspots.includes(h.id)).length;

  const inspectHotspot = (hotspot: SceneHotspot) => {
    setActiveHotspot(hotspot);
    recordHotspot(hotspot.id);
    announce(`Inspected ${hotspot.title}: ${hotspot.lore}`);

    if (hotspot.secretId) {
      unlockSecret(hotspot.secretId);
    }

    const totalAfter = new Set([...discoveredHotspots, hotspot.id]).size;
    if (totalAfter >= 3) {
      unlockAchievement('ach-scene-explorer');
    }
  };

  const unlockedTrivia = (scene.trivia ?? []).filter((t) =>
    scene.hotspots.some((h) => h.triviaId === t.id && discoveredHotspots.includes(h.id))
  );

  const fallback2D = (
    <div
      className="w-full h-full flex flex-col items-center justify-center p-6 text-center"
      style={{
        background: `radial-gradient(circle at 50% 45%, ${franchise.theme.accent}30, ${franchise.theme.fog} 75%, #030308 100%)`,
      }}
    >
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#D4AF37]">
        Accessible Spatial View · {scene.environmentPreset}
      </p>
      <p className="mt-2 font-display text-2xl text-[#F3F4FF]">{scene.title}</p>
      <p className="mt-2 max-w-md text-sm text-[#9EA3C7]">{scene.mood}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {scene.hotspots.map((hs) => (
          <Button
            key={hs.id}
            size="sm"
            variant={activeHotspot?.id === hs.id ? 'gold' : 'secondary'}
            onClick={() => inspectHotspot(hs)}
          >
            {hs.title}
          </Button>
        ))}
      </div>
    </div>
  );

  return (
    <div
      className="mx-auto max-w-7xl px-5 sm:px-8 pt-24 pb-16 space-y-8"
      style={{ ['--cv-u-accent' as string]: franchise.theme.accent }}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
            Module E · {franchise.name}
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] text-[#F3F4FF]">
            {scene.title}
          </h1>
          <p className="mt-2 max-w-2xl text-[#9EA3C7]">{scene.description}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-full cv-glass border border-[#D4AF37]/40 font-mono text-xs text-[#D4AF37]">
            Discoveries: {foundInScene} / {scene.hotspots.length}
          </div>
          <Button variant="secondary" size="sm" onClick={() => setListOnly((v) => !v)}>
            <Eye className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
            <span>{listOnly ? 'Show 3D Scene' : 'List View Only'}</span>
          </Button>
        </div>
      </div>

      {/* Camera Rail & Viewport */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <div className="relative h-[430px] rounded-3xl overflow-hidden border border-white/15">
            {listOnly ? (
              fallback2D
            ) : (
              <SceneDioramaCanvas
                scene={scene}
                franchise={franchise}
                cameraStopIndex={cameraStopIndex}
                activeHotspotId={activeHotspot?.id ?? null}
                discoveredHotspots={discoveredHotspots}
                onSelectHotspot={inspectHotspot}
                fallback={fallback2D}
              />
            )}
          </div>

          {/* Camera Rail Controls */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Camera rails">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#9EA3C7] mr-2">
              <Camera className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              Camera Rails:
            </span>
            {scene.cameraStops.map((stop, idx) => (
              <Button
                key={stop.label}
                size="sm"
                variant={cameraStopIndex === idx ? 'primary' : 'secondary'}
                onClick={() => setCameraStopIndex(idx)}
              >
                {stop.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Accessible Hotspot List & Lore Inspector */}
        <GlassPanel strong goldTop className="p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <h2 className="font-display text-xl text-[#F3F4FF]">Scene Hotspots</h2>
            <ul className="space-y-2">
              {scene.hotspots.map((hs) => {
                const found = discoveredHotspots.includes(hs.id);
                const active = activeHotspot?.id === hs.id;
                return (
                  <li key={hs.id}>
                    <button
                      type="button"
                      onClick={() => inspectHotspot(hs)}
                      className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-left flex items-center justify-between gap-2 border cursor-pointer transition-colors ${
                        active
                          ? 'bg-[var(--cv-u-accent)]/20 border-[#D4AF37] text-[#F3F4FF]'
                          : 'bg-white/5 border-white/10 text-[#9EA3C7] hover:text-[#F3F4FF]'
                      }`}
                    >
                      <span className="text-sm font-medium">{hs.title}</span>
                      {found ? (
                        <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" aria-label="Discovered" />
                      ) : (
                        <Compass className="w-4 h-4 text-[#9EA3C7] shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            {activeHotspot && (
              <div className="rounded-2xl bg-white/5 p-4 border border-white/10">
                <p className="font-mono text-xs uppercase text-[#D4AF37]">
                  Inspected Artifact
                </p>
                <h3 className="mt-1 font-display text-lg text-[#F3F4FF]">
                  {activeHotspot.title}
                </h3>
                <p className="mt-2 text-sm text-[#9EA3C7]">{activeHotspot.lore}</p>
                {activeHotspot.secretId && (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-mono text-[#D4AF37]">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Secret Ledger Entry Synchronized</span>
                  </p>
                )}
              </div>
            )}
          </div>

          <Link
            href={`/universes/${franchise.slug}`}
            className="text-xs font-mono text-[#9EA3C7] hover:text-[#F3F4FF]"
          >
            ← Back to {franchise.name}
          </Link>
        </GlassPanel>
      </div>

      {/* Scene-Unlocked Trivia */}
      <GlassPanel className="p-6">
        <h2 className="font-display text-xl text-[#F3F4FF]">
          Unlocked Scene Trivia ({unlockedTrivia.length}/{(scene.trivia ?? []).length})
        </h2>
        {unlockedTrivia.length === 0 ? (
          <p className="mt-2 text-sm text-[#9EA3C7]">
            Inspect hotspots above to unlock trivia inscribed inside this environment.
          </p>
        ) : (
          <div className="mt-4 space-y-5">
            {unlockedTrivia.map((tr) => {
              const chosen = triviaAnswers[tr.id];
              const isCorrect = chosen === tr.answer;
              return (
                <div key={tr.id} className="rounded-2xl bg-white/5 p-5 border border-white/10 space-y-3">
                  <p className="font-medium text-[#F3F4FF]">{tr.question}</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {tr.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setTriviaAnswers((prev) => ({ ...prev, [tr.id]: opt }))}
                        className={`min-h-[42px] px-3.5 rounded-xl text-left text-sm border cursor-pointer ${
                          chosen === opt
                            ? opt === tr.answer
                              ? 'bg-[#10B981]/20 border-[#10B981] text-[#F3F4FF]'
                              : 'bg-[#EF4444]/20 border-[#EF4444] text-[#F3F4FF]'
                            : 'bg-white/5 border-white/10 text-[#9EA3C7] hover:text-[#F3F4FF]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {chosen && (
                    <p className="text-xs font-mono text-[#D4AF37]">
                      {isCorrect ? 'Correct! ' : 'Note: '}
                      {tr.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </GlassPanel>
    </div>
  );
}
