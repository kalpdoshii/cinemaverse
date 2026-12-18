import Link from 'next/link';
import { GlassPanel } from '@/components/ui/GlassPanel';

export const metadata = {
  title: 'Offline Observatory Mode',
  description: 'Local-first offline status and cached routes in CINEMAVERSE.',
};

export default function OfflinePage() {
  return (
    <div className="mx-auto max-w-3xl px-5 sm:px-8 pt-28 pb-16">
      <GlassPanel strong goldTop className="p-8 space-y-5 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
          Observatory Offline Mode
        </p>
        <h1 className="font-display text-3xl text-[#F3F4FF]">
          Connection Interrupted Beyond the Rift
        </h1>
        <p className="text-sm text-[#9EA3C7]">
          Your watch progress, Arena high scores, discovered secrets, and previously visited routes remain saved locally in this browser.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/"
            className="min-h-[44px] px-5 inline-flex items-center rounded-full cv-btn-accent text-sm font-medium"
          >
            Return to Hub
          </Link>
          <Link
            href="/profile"
            className="min-h-[44px] px-5 inline-flex items-center rounded-full cv-glass border border-white/15 text-sm text-[#F3F4FF]"
          >
            Open Local Profile
          </Link>
        </div>
      </GlassPanel>
    </div>
  );
}
