import Link from 'next/link';
import { ArrowRight, Brain, EyeOff, GitCommitHorizontal, MessageSquareQuote, Search } from 'lucide-react';
import { getAllQuestions } from '@/data/franchises';
import { generateMarvelArenaQuestions } from '@/lib/arena/questionGenerator';
import { ACHIEVEMENTS } from '@/data/achievements';
import { GlassPanel } from '@/components/ui/GlassPanel';

export const metadata = {
  title: 'Fan Challenge Arena',
  description: 'Play five interactive lore trials across nine cinematic universes.',
};

const MODES = [
  {
    slug: 'clue',
    title: 'Guess-the-Subject (Clues)',
    desc: 'Reveal progressive hints and deduce the film, world, or hero in minimum clues.',
    icon: Search,
  },
  {
    slug: 'silhouette',
    title: 'Symbolic Silhouettes',
    desc: 'Identify iconic emblems, blades, and starships from abstract geometric silhouettes.',
    icon: EyeOff,
  },
  {
    slug: 'dialogue',
    title: 'Paraphrased Dialogue',
    desc: 'Trace memorable character philosophies and speeches from concise paraphrases.',
    icon: MessageSquareQuote,
  },
  {
    slug: 'timeline',
    title: 'Timeline Reconstruction',
    desc: 'Reorder pivotal canon events chronologically using drag-and-drop or keyboard arrows.',
    icon: GitCommitHorizontal,
  },
  {
    slug: 'quiz',
    title: 'Franchise Lore Quiz',
    desc: 'Rapid-fire mastery checks across all nine universes with streak & speed multipliers.',
    icon: Brain,
  },
];

export default async function ArenaIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ universe?: string }>;
}) {
  const { universe } = await searchParams;
  const allQuestions = [...getAllQuestions(), ...generateMarvelArenaQuestions()];
  const suffix = universe ? `?universe=${encodeURIComponent(universe)}` : '';

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-24 pb-16 space-y-12">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#D4AF37]">
          Module G · Five-Mode Trials
        </p>
        <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] text-[#F3F4FF]">
          Fan Challenge Arena
        </h1>
        <p className="mt-2 max-w-2xl text-[#9EA3C7]">
          Choose a trial mode below. Earn streak and speed bonuses, toggle untimed play anytime, and collect Observatory achievements.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {MODES.map((m) => {
          const Icon = m.icon;
          const count = allQuestions.filter((q) => q.game === m.slug).length;
          return (
            <GlassPanel key={m.slug} strong className="p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#D4AF37]">{count} Challenges</span>
                  <Icon className="w-5 h-5 text-[#2D6BFF]" aria-hidden="true" />
                </div>
                <h2 className="mt-3 font-display text-2xl text-[#F3F4FF]">{m.title}</h2>
                <p className="mt-2 text-sm text-[#9EA3C7]">{m.desc}</p>
              </div>

              <Link
                href={`/arena/${m.slug}${suffix}`}
                className="min-h-[44px] px-4 inline-flex items-center justify-between rounded-full cv-btn-accent text-sm font-medium"
              >
                <span>Enter Trial</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </GlassPanel>
          );
        })}
      </div>

      <GlassPanel className="p-6">
        <h2 className="font-display text-xl text-[#F3F4FF] mb-4">Observatory Achievements</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((a) => (
            <div key={a.id} className="rounded-xl bg-white/5 p-4 border border-white/10">
              <span className="font-mono text-[11px] uppercase text-[#D4AF37]">{a.badge}</span>
              <p className="mt-1 font-display text-base text-[#F3F4FF]">{a.title}</p>
              <p className="mt-1 text-xs text-[#9EA3C7]">{a.description}</p>
            </div>
          ))}
        </div>
      </GlassPanel>
    </div>
  );
}
