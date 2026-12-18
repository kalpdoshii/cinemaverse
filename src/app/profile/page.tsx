import { getMarvelCounts } from '@/lib/data/marvel';
import { ProfileClient } from '@/components/profile/ProfileClient';

export const metadata = {
  title: 'Personal Observatory Profile',
  description: 'Track watched Marvel titles, discovered secrets, Arena high scores, and saved runs.',
};

export default function ProfilePage() {
  const counts = getMarvelCounts();
  return <ProfileClient totalTitles={counts.titles} />;
}
