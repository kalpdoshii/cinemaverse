import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { FRANCHISE_BUNDLES } from '@/data/franchises';
import { GlassPanel } from '@/components/ui/GlassPanel';

export const metadata = {
  title: 'Inside the Scene',
  description: 'Step into nine original 3D atmospheric scenes with interactive hotspots and unlocked trivia.',
};

export default function ScenesIndexPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-24 pb-16 space-y-10">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
          Module E · Spatial Lore Dioramas
        </p>
        <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] text-[#F3F4FF]">
          Inside the Scene
        </h1>
        <p className="mt-2 max-w-2xl text-[#9EA3C7]">
          Explore original 3D architectural moods inspired by each universe, inspect hidden artifacts, and unlock trivia.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {FRANCHISE_BUNDLES.flatMap((bundle) =>
          bundle.scenes.map((scene) => (
            <GlassPanel key={scene.slug} strong className="p-6 flex flex-col justify-between gap-4">
              <div>
                <p
                  className="font-mono text-xs uppercase tracking-wider"
                  style={{ color: bundle.franchise.theme.accent }}
                >
                  {bundle.franchise.name}
                </p>
                <h2 className="mt-2 font-display text-2xl text-[#F3F4FF]">{scene.title}</h2>
                <p className="mt-2 text-sm text-[#9EA3C7]">{scene.mood}</p>
              </div>
              <Link
                href={`/scenes/${scene.slug}`}
                className="min-h-[44px] px-4 inline-flex items-center justify-between rounded-full bg-white/10 hover:bg-white/15 text-sm font-medium text-[#F3F4FF]"
              >
                <span>Enter Scene ({scene.hotspots.length} Hotspots)</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </GlassPanel>
          ))
        )}
      </div>
    </div>
  );
}
