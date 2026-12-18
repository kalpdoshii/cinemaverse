import { getMarvelDataset } from '@/lib/data/marvel';
import { StonesTrackerClient } from '@/components/stones/StonesTrackerClient';

export const metadata = {
  title: 'Infinity Stones Tracker',
  description: 'Trace all six Infinity Stones and legendary artifacts across wielders and Marvel titles.',
};

export default function StonesPage() {
  const ds = getMarvelDataset();
  return (
    <StonesTrackerClient
      artifacts={ds.artifacts}
      characters={ds.characters}
      titles={ds.titles}
    />
  );
}
