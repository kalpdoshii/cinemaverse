import Link from 'next/link';
import { GlassPanel } from '@/components/ui/GlassPanel';

export default function NotFound() {
  return (
    <div className="min-h-[75dvh] flex items-center justify-center px-5 pt-24">
      <GlassPanel strong goldTop className="max-w-lg w-full p-8 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
          404 · Uncharted Sector
        </p>
        <h1 className="mt-3 font-display text-3xl text-[#F3F4FF]">
          Beyond Charted Reality
        </h1>
        <p className="mt-3 text-sm text-[#9EA3C7]">
          This timeline coordinate does not correspond to a known universe, character, or scene.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="min-h-[44px] px-6 inline-flex items-center rounded-full cv-btn-accent text-sm font-medium"
          >
            Return to Constellation Hub
          </Link>
          <Link
            href="/universes"
            className="min-h-[44px] px-6 inline-flex items-center rounded-full cv-glass text-sm text-[#F3F4FF] hover:border-[#D4AF37]/60"
          >
            Browse Universes
          </Link>
        </div>
      </GlassPanel>
    </div>
  );
}
