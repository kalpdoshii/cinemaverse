import { getMarvelDataset } from '@/lib/data/marvel';
import { WatchOrderClient } from '@/components/watchorder/WatchOrderClient';

export const metadata = {
  title: 'Watch-Order Engine',
  description: 'Build interactive Marvel viewing checklists by release, chronology, phase, character, or Minimum Viable order.',
};

export default function WatchOrderPage() {
  const ds = getMarvelDataset();
  return (
    <WatchOrderClient
      titles={ds.titles}
      events={ds.events}
      characters={ds.characters}
    />
  );
}
