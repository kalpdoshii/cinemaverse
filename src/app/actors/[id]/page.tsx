import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Film, UserCircle2 } from 'lucide-react';
import { getMarvelActorById, getMarvelDataset } from '@/lib/data/marvel';
import { GlassPanel } from '@/components/ui/GlassPanel';

export function generateStaticParams() {
  return getMarvelDataset().actors.map((a) => ({ id: a.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const actor = getMarvelActorById(id);
  if (!actor) return { title: 'Actor Not Found' };
  return {
    title: actor.name,
    description: `Characters and Marvel titles featuring ${actor.name}.`,
  };
}

export default async function ActorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const actor = getMarvelActorById(id);
  if (!actor) notFound();

  const ds = getMarvelDataset();

  return (
    <div className="mx-auto max-w-5xl px-5 sm:px-8 pt-24 pb-16 space-y-8">
      <Link
        href="/characters"
        className="inline-flex items-center gap-2 text-sm text-[#9EA3C7] hover:text-[#F3F4FF]"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Character Archive</span>
      </Link>

      <GlassPanel strong goldTop className="p-7 sm:p-10">
        <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-[0.25em] text-[#D4AF37]">
          <UserCircle2 className="w-4 h-4" aria-hidden="true" />
          <span>Actor ↔ Character Dossier</span>
        </div>
        <h1 className="mt-2 font-display text-[clamp(2rem,4.5vw,3.4rem)] text-[#F3F4FF]">
          {actor.name}
        </h1>
        <p className="mt-2 text-sm text-[#9EA3C7]">
          Portrays {actor.roles.length} indexed character{actor.roles.length === 1 ? '' : 's'} across the Marvel dataset.
        </p>
      </GlassPanel>

      <div className="space-y-4">
        {actor.roles.map((role) => {
          const ch = ds.characters.find((c) => (c.id ?? `char-${c.slug}`) === role.characterId);
          const roleTitles = role.titleIds
            .map((tid) => ds.titles.find((t) => t.id === tid))
            .filter((t): t is NonNullable<typeof t> => Boolean(t));

          return (
            <GlassPanel key={role.characterId} className="p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs uppercase text-[#D4AF37]">Character Role</p>
                  <h2 className="mt-1 font-display text-2xl text-[#F3F4FF]">
                    {ch?.name ?? role.characterId}
                  </h2>
                </div>
                {ch && (
                  <Link
                    href={`/characters/${ch.slug}`}
                    className="min-h-[40px] px-4 inline-flex items-center gap-1.5 rounded-full cv-btn-accent text-xs font-medium"
                  >
                    <span>Character Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>

              {ch && <p className="text-sm text-[#9EA3C7]">{ch.summary}</p>}

              <div className="pt-3 border-t border-white/10">
                <p className="font-mono text-xs uppercase text-[#9EA3C7] mb-2 flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                  Indexed Appearances ({roleTitles.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {roleTitles.map((t) => (
                    <span
                      key={t.id}
                      className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-[#F3F4FF]"
                    >
                      {t.name} ({t.releaseDate.slice(0, 4)})
                    </span>
                  ))}
                </div>
              </div>
            </GlassPanel>
          );
        })}
      </div>

      <p className="text-xs font-mono text-[#9EA3C7]">
        Provenance: {actor.prov.source} ({actor.prov.verification})
      </p>
    </div>
  );
}
