'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';
import { useAnnouncer } from '@/lib/a11y/AnnouncerProvider';
import { SECRETS } from '@/data/secrets';

const KONAMI_SEQUENCE = [
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
];

const BEYOND_WORD = ['b', 'e', 'y', 'o', 'n', 'd'];
const PRUNE_WORD = ['p', 'r', 'u', 'n', 'e'];
const TVA_WORD = ['t', 'v', 'a'];

export function SecretListener() {
  const unlockSecret = useCinemaverseStore((s) => s.unlockSecret);
  const hydrateProgress = useCinemaverseStore((s) => s.hydrateProgress);
  const { announce } = useAnnouncer();
  const keyBuffer = useRef<string[]>([]);
  const [toastTitle, setToastTitle] = useState<string | null>(null);

  useEffect(() => {
    void hydrateProgress();
  }, [hydrateProgress]);

  useEffect(() => {
    let hideTimer: number | null = null;

    const triggerUnlock = (secretId: string) => {
      const newlyUnlocked = unlockSecret(secretId);
      if (!newlyUnlocked) return;
      const meta = SECRETS.find((s) => s.id === secretId);
      const label = meta ? `${meta.title}: ${meta.reward.label}` : 'Hidden Secret Discovered';
      setToastTitle(label);
      announce(`Secret unlocked: ${label}`, 'assertive');
      if (hideTimer) window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => setToastTitle(null), 5000);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      keyBuffer.current = [...keyBuffer.current, key].slice(-12);

      const recent10 = keyBuffer.current.slice(-10);
      if (
        recent10.length === 10 &&
        recent10.every((k, i) => k === KONAMI_SEQUENCE[i])
      ) {
        triggerUnlock('secret-konami-vault');
      }

      const recent6 = keyBuffer.current.slice(-6);
      if (recent6.length === 6 && recent6.every((k, i) => k === BEYOND_WORD[i])) {
        triggerUnlock('secret-gold-edge');
      }

      const recent5 = keyBuffer.current.slice(-5);
      const recent3 = keyBuffer.current.slice(-3);
      if (
        (recent5.length === 5 && recent5.every((k, i) => k === PRUNE_WORD[i])) ||
        (recent3.length === 3 && recent3.every((k, i) => k === TVA_WORD[i]))
      ) {
        triggerUnlock('secret-marvel-tva-room');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (hideTimer) window.clearTimeout(hideTimer);
    };
  }, [announce, unlockSecret]);

  if (!toastTitle) return null;

  return (
    <div
      role="status"
      className="fixed top-20 right-4 z-[75] max-w-xs rounded-2xl cv-glass-strong border border-[#D4AF37]/60 px-4 py-3 shadow-2xl"
    >
      <div className="flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-[#D4AF37]">
            Secret Unlocked
          </p>
          <p className="text-sm font-medium text-[#F3F4FF]">{toastTitle}</p>
        </div>
      </div>
    </div>
  );
}
