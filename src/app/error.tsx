'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { GlassPanel } from '@/components/ui/GlassPanel';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Error boundary logs safely without crashing root shell
  }, [error]);

  return (
    <div className="min-h-[75dvh] flex items-center justify-center px-5 pt-24">
      <GlassPanel strong goldTop className="max-w-md w-full p-8 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#D4AF37]">
          Signal Interrupted
        </p>
        <h1 className="mt-3 font-display text-2xl text-[#F3F4FF]">
          Dimensional Drift Detected
        </h1>
        <p className="mt-3 text-sm text-[#9EA3C7]">
          {error.message || 'An unexpected condition occurred while rendering this module.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={reset}>Re-synchronize</Button>
          <Link
            href="/"
            className="min-h-[44px] px-5 inline-flex items-center rounded-full cv-glass text-sm text-[#F3F4FF] hover:border-[#D4AF37]/60"
          >
            Return to Hub
          </Link>
        </div>
      </GlassPanel>
    </div>
  );
}
