import { FRANCHISE_BUNDLES } from '@/data/franchises';
import { UniverseGallery } from '@/components/universe/UniverseGallery';

export const metadata = {
  title: 'Universe Explorer',
  description: 'Explore nine interconnected cinematic realms through symbolic 3D portals.',
};

export default function UniversesPage() {
  const items = FRANCHISE_BUNDLES.map((b) => ({
    franchise: b.franchise,
    charCount: b.characters.length,
    eventCount: b.events.length,
    sceneCount: b.scenes.length,
  }));

  return <UniverseGallery items={items} />;
}
