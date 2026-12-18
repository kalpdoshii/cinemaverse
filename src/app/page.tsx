import { FRANCHISE_BUNDLES } from '@/data/franchises';
import { getMarvelCounts } from '@/lib/data/marvel';
import { HomeExperience, type FranchiseWithCounts } from '@/components/home/HomeExperience';

export default function HomePage() {
  const marvelCounts = getMarvelCounts();

  const items: FranchiseWithCounts[] = FRANCHISE_BUNDLES.map((b) => {
    const isMcu = b.franchise.slug === 'mcu';
    return {
      franchise: b.franchise,
      characterCount: isMcu ? marvelCounts.characters : b.characters.length,
      eventCount: isMcu ? marvelCounts.events : b.events.length,
      challengeCount: b.questions.length,
      titleCount: isMcu ? marvelCounts.titles : undefined,
      branchCount: isMcu ? marvelCounts.branches : 1,
    };
  });

  return <HomeExperience items={items} />;
}
