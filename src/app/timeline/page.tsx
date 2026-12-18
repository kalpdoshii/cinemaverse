import { getAllCharacters, getAllEvents, getAllFranchises } from '@/data/franchises';
import { getMarvelDataset } from '@/lib/data/marvel';
import { TimelineClient } from '@/components/timeline/TimelineClient';

export const metadata = {
  title: 'Multiverse Map & Timeline',
  description: 'Navigate parallel tracks, TVA-pruned branches, and crossover convergences across nine universes.',
};

export default async function TimelinePage({
  searchParams,
}: {
  searchParams: Promise<{ universe?: string }>;
}) {
  const { universe } = await searchParams;
  const marvel = getMarvelDataset();

  return (
    <TimelineClient
      events={getAllEvents()}
      franchises={getAllFranchises()}
      characters={getAllCharacters()}
      branches={marvel.branches}
      initialUniverse={universe ?? 'all'}
    />
  );
}
