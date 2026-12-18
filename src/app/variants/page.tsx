import { getMarvelDataset } from '@/lib/data/marvel';
import { VariantsClient } from '@/components/variants/VariantsClient';

export const metadata = {
  title: 'Variant Explorer',
  description: 'Compare Marvel multiverse variants side by side across realities.',
};

export default async function VariantsPage({
  searchParams,
}: {
  searchParams: Promise<{ root?: string }>;
}) {
  const { root } = await searchParams;
  const ds = getMarvelDataset();
  return <VariantsClient characters={ds.characters} initialRoot={root} />;
}
