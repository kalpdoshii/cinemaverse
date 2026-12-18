import { getAllCharacters, getAllEvents, getAllFranchises } from '@/data/franchises';
import { TimelineClient } from '@/components/timeline/TimelineClient';

export const metadata = {
  title: 'Multiverse Timeline',
  description: 'Navigate parallel tracks, alternate branches, and crossover convergences across nine universes.',
};

export default async function TimelinePage({
  searchParams,
}: {
  searchParams: Promise<{ universe?: string }>;
}) {
  const { universe } = await searchParams;
  return (
    <TimelineClient
      events={getAllEvents()}
      franchises={getAllFranchises()}
      characters={getAllCharacters()}
      initialUniverse={universe ?? 'all'}
    />
  );
}
