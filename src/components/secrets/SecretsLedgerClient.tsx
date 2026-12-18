'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Lock, Unlock, Sparkles, Compass, Moon } from 'lucide-react';
import { SECRETS } from '@/data/secrets';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';
import { useAnnouncer } from '@/lib/a11y/AnnouncerProvider';

const SecretRoomCanvas = dynamic(
  () => import('./SecretRoomCanvas').then((m) => m.SecretRoomCanvas),
  { ssr: false }
);

export function SecretsLedgerClient() {
  const unlockedSecrets = useCinemaverseStore((s) => s.progress.unlockedSecrets);
  const unlockSecret = useCinemaverseStore((s) => s.unlockSecret);
  const goldEdgeActive = useCinemaverseStore((s) => s.goldEdgeActive);
  const setGoldEdgeActive = useCinemaverseStore((s) => s.setGoldEdgeActive);
  const { announce } = useAnnouncer();

  const [orbitAngleAccum, setOrbitAngleAccum] = useState(0);
  const lastAngleRef = useRef<number | null>(null);

  // Automatic time-of-day check (twilight/night hours 19:00–06:00)
  useEffect(() => {
    const hr = new Date().getHours();
    if (hr >= 19 || hr < 6) {
      unlockSecret('secret-midnight-watch');
    }
  }, [unlockSecret]);

  const hasSecretRoom = unlockedSecrets.includes('secret-konami-vault');
  const hasTvaRoom = unlockedSecrets.includes('secret-marvel-tva-room');
  const hasTeaser = unlockedSecrets.includes('secret-constellation-triad');
  const hasGoldEdge = unlockedSecrets.includes('secret-gold-edge');

  const handleAstrolabeMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
    if (lastAngleRef.current !== null) {
      let diff = angle - lastAngleRef.current;
      if (diff > Math.PI) diff -= Math.PI * 2;
      if (diff < -Math.PI) diff += Math.PI * 2;
      const next = orbitAngleAccum + Math.abs(diff);
      setOrbitAngleAccum(next);
      if (next >= Math.PI * 3.2) {
        if (unlockSecret('secret-orbit-compass')) {
          announce('Celestial Navigator unlocked via orbital gesture.');
        }
      }
    }
    lastAngleRef.current = angle;
  };

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-24 pb-16 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
            Module H · Hidden Observatory
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] text-[#F3F4FF]">
            Secrets Ledger
          </h1>
          <p className="mt-2 max-w-2xl text-[#9EA3C7]">
            Only discovered secrets reveal their rewards. Locked entries display cryptic hints—never spoilers.
          </p>
        </div>

        <div className="px-5 py-2.5 rounded-full cv-glass-strong border border-[#D4AF37]/50 font-mono text-sm text-[#D4AF37]">
          {unlockedSecrets.length} / {SECRETS.length} Discovered
        </div>
      </div>

      {/* Interactive Astrolabe & Nocturne Instruments */}
      <div className="grid gap-6 md:grid-cols-2">
        <GlassPanel
          onPointerMove={handleAstrolabeMove}
          onPointerLeave={() => {
            lastAngleRef.current = null;
          }}
          className="p-6 flex flex-col justify-between gap-4 border border-white/15"
        >
          <div>
            <p className="font-mono text-xs uppercase text-[#D4AF37] flex items-center gap-2">
              <Compass className="w-4 h-4" aria-hidden="true" />
              Astrolabe Ring Calibration
            </p>
            <p className="mt-2 text-sm text-[#9EA3C7]">
              Trace a wide circular orbit across this panel with your pointer—or calibrate via keyboard below.
            </p>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-[#9EA3C7]">
              Alignment: {Math.min(100, Math.round((orbitAngleAccum / (Math.PI * 3.2)) * 100))}%
            </span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setOrbitAngleAccum(Math.PI * 3.2);
                unlockSecret('secret-orbit-compass');
              }}
            >
              Calibrate Astrolabe Orbit
            </Button>
          </div>
        </GlassPanel>

        <GlassPanel className="p-6 flex flex-col justify-between gap-4 border border-white/15">
          <div>
            <p className="font-mono text-xs uppercase text-[#D4AF37] flex items-center gap-2">
              <Moon className="w-4 h-4" aria-hidden="true" />
              Nocturne Lens & Keystroke Vault
            </p>
            <p className="mt-2 text-sm text-[#9EA3C7]">
              Observe after dusk, or align the Nocturne Lens manually for daytime expeditions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => unlockSecret('secret-midnight-watch')}
            >
              Align Nocturne Lens
            </Button>
            {hasGoldEdge && (
              <Button
                size="sm"
                variant={goldEdgeActive ? 'gold' : 'secondary'}
                onClick={() => setGoldEdgeActive(!goldEdgeActive)}
              >
                {goldEdgeActive ? 'Gold-Edge Active' : 'Enable Gold-Edge'}
              </Button>
            )}
          </div>
        </GlassPanel>
      </div>

      {/* Unlockable Reward Chambers */}
      {hasSecretRoom && (
        <GlassPanel strong goldTop className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-xs uppercase text-[#D4AF37]">
                Unlocked Secret 3D Room
              </p>
              <h2 className="font-display text-2xl text-[#F3F4FF]">The Projection Sanctum</h2>
            </div>
            <Sparkles className="w-6 h-6 text-[#D4AF37]" aria-hidden="true" />
          </div>
          <div className="h-[300px] rounded-2xl overflow-hidden border border-[#D4AF37]/40">
            <SecretRoomCanvas variant="projection" />
          </div>
        </GlassPanel>
      )}

      {hasTvaRoom && (
        <GlassPanel strong goldTop className="p-6 space-y-4 border border-[#F59E0B]/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-xs uppercase text-[#F59E0B]">
                Unlocked Secret 3D Room · TVA Protocol
              </p>
              <h2 className="font-display text-2xl text-[#F3F4FF]">TVA Time-Theater Sanctum</h2>
            </div>
            <Sparkles className="w-6 h-6 text-[#F59E0B]" aria-hidden="true" />
          </div>
          <div className="h-[300px] rounded-2xl overflow-hidden border border-[#F59E0B]/45">
            <SecretRoomCanvas variant="tva" />
          </div>
        </GlassPanel>
      )}

      {hasTeaser && (
        <GlassPanel strong className="p-6 border border-[#8B4DFF]/50">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#8B4DFF]">
            Secret Universe Teaser Unlocked
          </p>
          <h2 className="mt-2 font-display text-2xl text-[#F3F4FF]">
            Universe-Zero: The Cartographer’s Vault
          </h2>
          <p className="mt-2 text-sm text-[#9EA3C7]">
            Beyond the nine charted portals orbits a silent tenth coordinate—where every deleted scene, unused draft, and unbuilt world converges.
          </p>
        </GlassPanel>
      )}

      {/* 15 Secrets Ledger (No Spoilers for Locked Entries) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SECRETS.map((sec, idx) => {
          const unlocked = unlockedSecrets.includes(sec.id);
          return (
            <GlassPanel
              key={sec.id}
              className={`p-5 flex flex-col justify-between gap-3 border ${
                unlocked ? 'border-[#D4AF37]/60' : 'border-white/10'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span className={unlocked ? 'text-[#D4AF37]' : 'text-[#9EA3C7]'}>
                    Entry #{String(idx + 1).padStart(2, '0')} · {sec.category}
                  </span>
                  {unlocked ? (
                    <Unlock className="w-4 h-4 text-[#D4AF37]" aria-label="Discovered" />
                  ) : (
                    <Lock className="w-4 h-4 text-[#9EA3C7]" aria-label="Locked" />
                  )}
                </div>

                {unlocked ? (
                  <>
                    <h2 className="mt-2 font-display text-lg text-[#F3F4FF]">{sec.title}</h2>
                    <p className="mt-1 text-xs font-mono text-[#D4AF37]">
                      Reward: {sec.reward.label}
                    </p>
                    <p className="mt-2 text-sm text-[#9EA3C7]">{sec.reward.description}</p>
                  </>
                ) : (
                  <>
                    <h2 className="mt-2 font-display text-lg text-[#9EA3C7]">
                      Undiscovered Anomaly
                    </h2>
                    <p className="mt-2 text-sm text-[#9EA3C7]">Hint: {sec.hint}</p>
                  </>
                )}
              </div>
            </GlassPanel>
          );
        })}
      </div>
    </div>
  );
}
