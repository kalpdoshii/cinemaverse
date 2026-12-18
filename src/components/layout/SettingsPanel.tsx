'use client';

import React from 'react';
import { Volume2, VolumeX, Sparkles, Sliders, Eye } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { useCinemaverseStore, type ReducedMotionMode } from '@/store/useCinemaverseStore';
import type { QualityMode } from '@/lib/quality/qualityManager';

export function SettingsPanel() {
  const open = useCinemaverseStore((s) => s.settingsOpen);
  const setOpen = useCinemaverseStore((s) => s.setSettingsOpen);

  const soundEnabled = useCinemaverseStore((s) => s.soundEnabled);
  const setSoundEnabled = useCinemaverseStore((s) => s.setSoundEnabled);

  const reducedMotionMode = useCinemaverseStore((s) => s.reducedMotionMode);
  const setReducedMotionMode = useCinemaverseStore((s) => s.setReducedMotionMode);

  const qualityMode = useCinemaverseStore((s) => s.qualityMode);
  const setQualityMode = useCinemaverseStore((s) => s.setQualityMode);

  const grainEnabled = useCinemaverseStore((s) => s.grainEnabled);
  const setGrainEnabled = useCinemaverseStore((s) => s.setGrainEnabled);

  const timersDisabled = useCinemaverseStore((s) => s.timersDisabled);
  const setTimersDisabled = useCinemaverseStore((s) => s.setTimersDisabled);

  const unlockedSecrets = useCinemaverseStore((s) => s.progress.unlockedSecrets);
  const goldEdgeActive = useCinemaverseStore((s) => s.goldEdgeActive);
  const setGoldEdgeActive = useCinemaverseStore((s) => s.setGoldEdgeActive);
  const goldEdgeUnlocked = unlockedSecrets.includes('secret-gold-edge');

  return (
    <Dialog
      open={open}
      onClose={() => setOpen(false)}
      title="Observatory Controls"
      description="Tune audio, visual fidelity, motion comfort, and accessibility preferences."
    >
      <div className="space-y-6">
        {/* Sound toggle */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {soundEnabled ? (
              <Volume2 className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-5 h-5 text-[#9EA3C7]" aria-hidden="true" />
            )}
            <div>
              <p className="font-medium text-[#F3F4FF]">Ambient Soundscape</p>
              <p className="text-xs text-[#9EA3C7]">Subtle procedural synth resonance (muted by default)</p>
            </div>
          </div>
          <Button
            variant={soundEnabled ? 'primary' : 'secondary'}
            size="sm"
            aria-pressed={soundEnabled}
            onClick={() => setSoundEnabled(!soundEnabled)}
          >
            {soundEnabled ? 'On' : 'Off'}
          </Button>
        </div>

        {/* Reduced motion override */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#2D6BFF]" aria-hidden="true" />
            <p className="font-medium text-[#F3F4FF]">Motion Mode</p>
          </div>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Motion mode">
            {(
              [
                { id: 'system', label: 'System' },
                { id: 'reduce', label: 'Reduced' },
                { id: 'motion', label: 'Full' },
              ] as { id: ReducedMotionMode; label: string }[]
            ).map((opt) => (
              <Button
                key={opt.id}
                size="sm"
                variant={reducedMotionMode === opt.id ? 'primary' : 'secondary'}
                aria-pressed={reducedMotionMode === opt.id}
                onClick={() => setReducedMotionMode(opt.id)}
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Quality mode */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#8B4DFF]" aria-hidden="true" />
            <p className="font-medium text-[#F3F4FF]">3D Render Quality</p>
          </div>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="3D render quality">
            {(
              [
                { id: 'auto', label: 'Auto' },
                { id: 'high', label: 'High' },
                { id: 'low', label: 'Low' },
              ] as { id: QualityMode; label: string }[]
            ).map((opt) => (
              <Button
                key={opt.id}
                size="sm"
                variant={qualityMode === opt.id ? 'primary' : 'secondary'}
                aria-pressed={qualityMode === opt.id}
                onClick={() => setQualityMode(opt.id)}
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Film grain */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-[#9EA3C7]" aria-hidden="true" />
            <div>
              <p className="font-medium text-[#F3F4FF]">Film Grain Overlay</p>
              <p className="text-xs text-[#9EA3C7]">Subtle 35mm texture over cosmic backdrops</p>
            </div>
          </div>
          <Button
            variant={grainEnabled ? 'primary' : 'secondary'}
            size="sm"
            aria-pressed={grainEnabled}
            onClick={() => setGrainEnabled(!grainEnabled)}
          >
            {grainEnabled ? 'On' : 'Off'}
          </Button>
        </div>

        {/* Arena timers toggle */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium text-[#F3F4FF]">Disable Arena Timers</p>
            <p className="text-xs text-[#9EA3C7]">Play Fan Challenge Arena at your own pace</p>
          </div>
          <Button
            variant={timersDisabled ? 'primary' : 'secondary'}
            size="sm"
            aria-pressed={timersDisabled}
            onClick={() => setTimersDisabled(!timersDisabled)}
          >
            {timersDisabled ? 'Untimed' : 'Timed'}
          </Button>
        </div>

        {/* Secret Cosmetic Mode if unlocked */}
        {goldEdgeUnlocked && (
          <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#D4AF37]/30">
            <div>
              <p className="font-medium text-[#D4AF37]">Gold-Edge Protocol (Unlocked)</p>
              <p className="text-xs text-[#9EA3C7]">Gilded interface borders and solar accents</p>
            </div>
            <Button
              variant={goldEdgeActive ? 'gold' : 'secondary'}
              size="sm"
              aria-pressed={goldEdgeActive}
              onClick={() => setGoldEdgeActive(!goldEdgeActive)}
            >
              {goldEdgeActive ? 'Active' : 'Enable'}
            </Button>
          </div>
        )}
      </div>
    </Dialog>
  );
}
