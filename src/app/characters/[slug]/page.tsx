import { notFound } from 'next/navigation';
import { getAllCharacters, getCharacterBySlug, getFranchiseBundle } from '@/data/franchises';
import { getMarvelActorById, getMarvelVariants } from '@/lib/data/marvel';
import type { Actor } from '@/data/schema';
import { CharacterProfileClient } from '@/components/characters/CharacterProfileClient';

export function generateStaticParams() {
  return getAllCharacters().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const char = getCharacterBySlug(slug);
  if (!char) return { title: 'Character Not Found' };
  return {
    title: char.name,
    description: char.summary,
    openGraph: {
      title: `${char.name} | CINEMAVERSE`,
      description: char.summary,
      images: [
        `/api/og?title=${encodeURIComponent(char.name)}&subtitle=${encodeURIComponent(
          char.summary.slice(0, 120)
        )}&tag=${encodeURIComponent(char.franchise.toUpperCase())}`,
      ],
    },
  };
}

export default async function CharacterProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const character = getCharacterBySlug(slug);
  if (!character) notFound();

  const bundle = getFranchiseBundle(character.franchise);
  if (!bundle) notFound();

  const actors = (character.actorIds ?? [])
    .map((aid) => getMarvelActorById(aid))
    .filter((a): a is Actor => Boolean(a));

  const variants = character.franchise === 'mcu' ? getMarvelVariants(character.slug) : [];

  return (
    <CharacterProfileClient
      character={character}
      franchise={bundle.franchise}
      relatedCharacters={getAllCharacters()}
      actors={actors}
      variants={variants}
    />
  );
}
