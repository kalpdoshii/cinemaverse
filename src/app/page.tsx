import { FRANCHISE_BUNDLES } from '@/data/franchises';
import { HomeExperience, type FranchiseWithCounts } from '@/components/home/HomeExperience';

export default function HomePage() {
  const items: FranchiseWithCounts[] = FRANCHISE_BUNDLES.map((b) => ({
    franchise: b.franchise,
    characterCount: b.characters.length,
    eventCount: b.events.length,
    challengeCount: b.questions.length,
  }));

  return <HomeExperience items={items} />;
}
