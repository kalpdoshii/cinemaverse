import { notFound } from 'next/navigation';
import { getAllFranchises, getFranchiseBundle } from '@/data/franchises';
import { getMarvelDataset } from '@/lib/data/marvel';
import { fetchFranchiseMedia } from '@/lib/api/tmdb';
import { UniverseDetailClient } from '@/components/universe/UniverseDetailClient';

export function generateStaticParams() {
  return getAllFranchises().map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = getFranchiseBundle(slug);
  if (!bundle) return { title: 'Universe Not Found' };
  return {
    title: bundle.franchise.name,
    description: bundle.franchise.tagline,
  };
}

export default async function UniverseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = getFranchiseBundle(slug);
  if (!bundle) notFound();

  const mediaResponse = await fetchFranchiseMedia(slug, bundle.franchise.tmdb);
  const extendedTitles = slug === 'mcu' ? getMarvelDataset().titles : [];

  return (
    <UniverseDetailClient
      franchise={bundle.franchise}
      characters={bundle.characters}
      events={bundle.events}
      scenes={bundle.scenes}
      mediaResponse={mediaResponse}
      extendedTitles={extendedTitles}
    />
  );
}

