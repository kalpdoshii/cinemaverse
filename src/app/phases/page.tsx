import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getMarvelDataset } from '@/lib/data/marvel';
import { GlassPanel } from '@/components/ui/GlassPanel';

export const metadata = {
  title: 'Phase & Saga Explorer',
  description: 'Editorial journey through MCU Phases 1 to 7 across the Infinity, Multiverse, and Mutant Sagas.',
};

const PHASE_META: Array<{
  phase: number;
  saga: string;
  accent: string;
  themeNote: string;
}> = [
  { phase: 1, saga: 'The Infinity Saga', accent: '#2D6BFF', themeNote: 'Origin stories converging in New York as the Tesseract and Avengers Initiative awaken.' },
  { phase: 2, saga: 'The Infinity Saga', accent: '#38BDF8', themeNote: 'Hydra’s collapse inside S.H.I.E.L.D., cosmic Guardians, and the Mind Stone birth of Vision.' },
  { phase: 3, saga: 'The Infinity Saga', accent: '#D4AF37', themeNote: 'Civil rupture, Wakanda’s emergence, the Snap, and the Quantum Time Heist.' },
  { phase: 4, saga: 'The Multiverse Saga', accent: '#8B4DFF', themeNote: 'Grief, Scarlet Witch chaos, TVA branches, and Spider-Men crossing dimensional seams.' },
  { phase: 5, saga: 'The Multiverse Saga', accent: '#10B981', themeNote: 'Quantum Realm Kangs, the New Avengers, Daredevil’s return, and Deadpool & Wolverine in the Void.' },
  { phase: 6, saga: 'The Multiverse Saga', accent: '#EF4444', themeNote: 'Earth-828’s Fantastic Four, Doctor Doom, and the Battleworld collision.' },
  { phase: 7, saga: 'The Mutant Saga', accent: '#F59E0B', themeNote: 'Announced post-Secret Wars era centering on recast X-Men, Ghost Rider, and Black Panther III.' },
];

export default function PhasesPage() {
  const ds = getMarvelDataset();

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8 pt-24 pb-16 space-y-12">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
          Saga Architecture
        </p>
        <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] text-[#F3F4FF]">
          Phase & Saga Explorer
        </h1>
        <p className="mt-2 max-w-2xl text-[#9EA3C7]">
          An editorial chronicle across every Marvel Studios Phase—linking release rails to pivotal events.
        </p>
      </div>

      <div className="space-y-12">
        {PHASE_META.map((pm) => {
          const phaseTitles = ds.titles.filter((t) => t.phase === pm.phase);
          const phaseEvents = ds.events.filter((e) => e.era === `Phase ${pm.phase}`).slice(0, 4);

          return (
            <section key={pm.phase} aria-label={`Phase ${pm.phase}`}>
              <GlassPanel strong className="p-6 sm:p-8 border border-white/10">
                <div className="flex flex-col md:flex-row gap-8">
                  <div className="md:w-56 shrink-0 flex flex-col justify-between border-l-2 pl-5" style={{ borderColor: pm.accent }}>
                    <div>
                      <span className="font-mono text-xs uppercase tracking-widest text-[#D4AF37]">
                        {pm.saga}
                      </span>
                      <p className="mt-2 font-display text-7xl font-bold text-[#F3F4FF]/20 leading-none">
                        0{pm.phase}
                      </p>
                      <h2 className="mt-2 font-display text-2xl text-[#F3F4FF]">
                        Phase {pm.phase}
                      </h2>
                    </div>
                    <p className="mt-4 text-xs text-[#9EA3C7]">{pm.themeNote}</p>
                  </div>

                  <div className="flex-1 space-y-5">
                    <div>
                      <p className="font-mono text-xs uppercase text-[#9EA3C7] mb-2">
                        Release Rail ({phaseTitles.length} Titles)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {phaseTitles.map((t) => (
                          <Link
                            key={t.id}
                            href="/watch-order"
                            className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-[#D4AF37] text-xs text-[#F3F4FF]"
                          >
                            {t.name}{' '}
                            <span className="font-mono text-[10px] text-[#D4AF37]">
                              ({t.releaseDate.slice(0, 4)})
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {phaseEvents.length > 0 && (
                      <div>
                        <p className="font-mono text-xs uppercase text-[#9EA3C7] mb-2">
                          Defining Milestones
                        </p>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          {phaseEvents.map((ev) => (
                            <div
                              key={ev.id}
                              className="rounded-xl bg-white/5 p-3.5 border border-white/10"
                            >
                              <p className="font-mono text-[11px] text-[#D4AF37]">
                                {ev.inUniverseDate}
                              </p>
                              <p className="mt-0.5 font-medium text-sm text-[#F3F4FF]">
                                {ev.title}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <Link
                      href={`/universes/mcu`}
                      className="inline-flex items-center gap-1.5 text-xs font-mono text-[#D4AF37] hover:underline"
                    >
                      <span>Filter Phase {pm.phase} in MCU Catalog</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </GlassPanel>
            </section>
          );
        })}
      </div>
    </div>
  );
}
