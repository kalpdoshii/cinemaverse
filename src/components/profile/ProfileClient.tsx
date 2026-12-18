'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, KeyRound, ListChecks, Shield, Sparkles, Trophy } from 'lucide-react';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { SECRETS } from '@/data/secrets';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { Button } from '@/components/ui/Button';

export function ProfileClient({ totalTitles }: { totalTitles: number }) {
  const watchedTitleIds = useCinemaverseStore((s) => s.watchedTitleIds);
  const progress = useCinemaverseStore((s) => s.progress);
  const savedComparisons = useCinemaverseStore((s) => s.savedComparisons);
  const savedWhatIfs = useCinemaverseStore((s) => s.savedWhatIfs);
  const spoilerShield = useCinemaverseStore((s) => s.spoilerShield);
  const setSpoilerShield = useCinemaverseStore((s) => s.setSpoilerShield);

  useEffect(() => {
    if (watchedTitleIds.length > 0 || progress.unlockedSecrets.length > 0 || progress.arenaHistory.length > 0) {
      useCinemaverseStore.getState().unlockSecret('secret-marvel-profile-chronicle');
    }
  }, [progress.arenaHistory.length, progress.unlockedSecrets.length, watchedTitleIds.length]);

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-24 pb-16 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
            Local-First Observatory Passport
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] text-[#F3F4FF]">
            Personal Profile
          </h1>
          <p className="mt-2 max-w-2xl text-[#9EA3C7]">
            Your watch progress, discovered secrets, Arena records, saved character comparisons, and speculative branches—persisted locally with optional Supabase sync.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              setSpoilerShield(
                spoilerShield === 'none'
                  ? 'watched-only'
                  : spoilerShield === 'watched-only'
                    ? 'full'
                    : 'none'
              )
            }
          >
            Spoiler Shield: {spoilerShield}
          </Button>
        </div>
      </div>

      {/* Stat Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <GlassPanel strong className="p-5">
          <ListChecks className="w-5 h-5 text-[#10B981]" aria-hidden="true" />
          <p className="mt-3 font-display text-3xl text-[#F3F4FF]">
            {watchedTitleIds.length} / {totalTitles}
          </p>
          <p className="mt-1 text-xs font-mono text-[#9EA3C7]">Titles Watched</p>
        </GlassPanel>

        <GlassPanel strong className="p-5">
          <KeyRound className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
          <p className="mt-3 font-display text-3xl text-[#F3F4FF]">
            {progress.unlockedSecrets.length} / {SECRETS.length}
          </p>
          <p className="mt-1 text-xs font-mono text-[#9EA3C7]">Secrets Discovered</p>
        </GlassPanel>

        <GlassPanel strong className="p-5">
          <Trophy className="w-5 h-5 text-[#2D6BFF]" aria-hidden="true" />
          <p className="mt-3 font-display text-3xl text-[#F3F4FF]">{progress.highScore}</p>
          <p className="mt-1 text-xs font-mono text-[#9EA3C7]">
            Arena High Score (Streak {progress.bestStreak})
          </p>
        </GlassPanel>

        <GlassPanel strong className="p-5">
          <Sparkles className="w-5 h-5 text-[#8B4DFF]" aria-hidden="true" />
          <p className="mt-3 font-display text-3xl text-[#F3F4FF]">{savedWhatIfs.length}</p>
          <p className="mt-1 text-xs font-mono text-[#9EA3C7]">Saved What-If Branches</p>
        </GlassPanel>
      </div>

      {/* Saved Comparisons & What-If Runs */}
      <div className="grid gap-6 md:grid-cols-2">
        <GlassPanel className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-[#F3F4FF]">Saved Comparisons</h2>
            <Link href="/characters" className="text-xs font-mono text-[#D4AF37] hover:underline">
              Open Archive
            </Link>
          </div>
          {savedComparisons.length === 0 ? (
            <p className="text-sm text-[#9EA3C7]">
              Compare 2 or 3 characters in the Character Archive to save comparisons here.
            </p>
          ) : (
            <ul className="space-y-2">
              {savedComparisons.map((cmp, idx) => (
                <li
                  key={idx}
                  className="rounded-xl bg-white/5 px-4 py-2.5 text-sm text-[#F3F4FF] border border-white/10"
                >
                  {cmp.join(' vs ')}
                </li>
              ))}
            </ul>
          )}
        </GlassPanel>

        <GlassPanel className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-[#F3F4FF]">Saved What-If Runs</h2>
            <Link href="/what-if" className="text-xs font-mono text-[#D4AF37] hover:underline">
              Open Machine
            </Link>
          </div>
          {savedWhatIfs.length === 0 ? (
            <p className="text-sm text-[#9EA3C7]">
              Synthesize a hypothetical branch in the What-If Machine to log it here.
            </p>
          ) : (
            <ul className="space-y-2">
              {savedWhatIfs.map((w) => (
                <li
                  key={w.id}
                  className="rounded-xl bg-white/5 px-4 py-3 border border-white/10 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-medium text-[#F3F4FF]">{w.title}</p>
                    <p className="text-xs text-[#9EA3C7]">{w.divergence}</p>
                  </div>
                  <Link href="/what-if" aria-label="Open What-If Machine">
                    <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </GlassPanel>
      </div>
    </div>
  );
}
