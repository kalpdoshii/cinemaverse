import { notFound } from 'next/navigation';
import { getAllCharacters, getCharacterBySlug, getFranchiseBundle } from '@/data/franchises';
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

  return (
    <CharacterProfileClient
      character={character}
      franchise={bundle.franchise}
      relatedCharacters={getAllCharacters()}
    />
  );
}
