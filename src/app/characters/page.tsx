import { getAllCharacters, getAllFranchises } from '@/data/franchises';
import { CharacterArchiveClient } from '@/components/characters/CharacterArchiveClient';

export const metadata = {
  title: 'Character Archive',
  description: 'Explore an interactive character relationship constellation, compare stats, and trace character evolution.',
};

export default async function CharactersPage({
  searchParams,
}: {
  searchParams: Promise<{ universe?: string }>;
}) {
  const { universe } = await searchParams;
  return (
    <CharacterArchiveClient
      characters={getAllCharacters()}
      franchises={getAllFranchises()}
      initialUniverse={universe ?? 'all'}
    />
  );
}
