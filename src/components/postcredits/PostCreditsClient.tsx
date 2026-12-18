'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, Film, Shield } from 'lucide-react';
import type { PostCreditEntry } from '@/data/franchises/marvel/curated/postCredits';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { isSpoilerRedacted } from '@/lib/data/spoiler';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';

export function PostCreditsClient({ entries }: { entries: PostCreditEntry[] }) {
  const spoilerShield = useCinemaverseStore((s) => s.spoilerShield);
  const setSpoilerShield = useCinemaverseStore((s) => s.setSpoilerShield);
  const watchedTitleIds = useCinemaverseStore((s) => s.watchedTitleIds);
  const unlockSecret = useCinemaverseStore((s) => s.unlockSecret);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const toggleReveal = (id: string) => {
    unlockSecret('secret-marvel-postcredit-vault');
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="mx-auto max-w-5xl px-5 sm:px-8 pt-24 pb-16 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
            Spoiler-Gated Archive
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] text-[#F3F4FF]">
            Post-Credit Scene Vault
          </h1>
          <p className="mt-2 max-w-2xl text-[#9EA3C7]">
            Mid-credit and post-credit turning points across the Infinity and Multiverse Sagas. Outcomes respect your global Spoiler Shield or can be revealed individually.
          </p>
        </div>

        <div className="flex items-center gap-2" role="group" aria-label="Vault spoiler level">
          <Shield className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
          {(['full', 'watched-only', 'none'] as const).map((m) => (
            <Button
              key={m}
              size="sm"
              variant={spoilerShield === m ? 'primary' : 'secondary'}
              onClick={() => {
                setSpoilerShield(m);
                unlockSecret('secret-marvel-postcredit-vault');
              }}
            >
              {m === 'full' ? 'Hide All' : m === 'watched-only' ? 'Watched Only' : 'Show All'}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {entries.map((entry) => {
          const shieldedByGlobal =
            spoilerShield === 'none'
              ? false
              : isSpoilerRedacted(entry.spoilerTier, spoilerShield, [entry.titleId], watchedTitleIds);
          const manuallyRevealed = revealedIds.includes(entry.id);
          const hidden = shieldedByGlobal && !manuallyRevealed;

          return (
            <GlassPanel key={entry.id} strong className="p-6 space-y-3 border border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-mono">
                  <Film className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                  <span className="text-[#D4AF37] uppercase">{entry.timing}</span>
                  <span className="text-[#9EA3C7]">· Phase {entry.phase}</span>
                </div>

                {shieldedByGlobal && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => toggleReveal(entry.id)}
                  >
                    {manuallyRevealed ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Re-mask</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                        <span>Reveal Outcome</span>
                      </>
                    )}
                  </Button>
                )}
              </div>

              <h2 className="font-display text-2xl text-[#F3F4FF]">{entry.titleName}</h2>
              <p className="text-sm text-[#9EA3C7]">Setup: {entry.teaser}</p>

              <div className="rounded-xl bg-white/5 p-4 border border-white/10">
                <p className="font-mono text-[11px] uppercase text-[#D4AF37] mb-1">
                  Scene Outcome
                </p>
                <p className="text-sm text-[#F3F4FF]">
                  {hidden
                    ? '[Spoiler Shield Active — Click "Reveal Outcome" or mark title as watched to inspect.]'
                    : entry.outcome}
                </p>
              </div>
            </GlassPanel>
          );
        })}
      </div>
    </div>
  );
}
