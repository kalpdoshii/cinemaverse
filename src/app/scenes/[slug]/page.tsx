import { notFound } from 'next/navigation';
import { getAllScenes, getFranchiseBundle, getSceneBySlug } from '@/data/franchises';
import { SceneExperienceClient } from '@/components/scenes/SceneExperienceClient';

export function generateStaticParams() {
  return getAllScenes().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const scene = getSceneBySlug(slug);
  if (!scene) return { title: 'Scene Not Found' };
  return {
    title: scene.title,
    description: scene.description,
  };
}

export default async function SceneDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const scene = getSceneBySlug(slug);
  if (!scene) notFound();

  const bundle = getFranchiseBundle(scene.franchise);
  if (!bundle) notFound();

  return <SceneExperienceClient scene={scene} franchise={bundle.franchise} />;
}
