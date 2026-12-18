import { getMarvelDataset } from '@/lib/data/marvel';
import { AppearanceMatrixClient } from '@/components/matrix/AppearanceMatrixClient';

export const metadata = {
  title: 'Appearance Matrix',
  description: 'Interactive Character × Title crossover matrix across the Marvel Cinematic Universe.',
};

export default function AppearanceMatrixPage() {
  const ds = getMarvelDataset();
  return (
    <AppearanceMatrixClient
      characters={ds.characters}
      titles={ds.titles}
      actors={ds.actors}
    />
  );
}
