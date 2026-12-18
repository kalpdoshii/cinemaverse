import { POST_CREDITS_VAULT } from '@/data/franchises/marvel/curated/postCredits';
import { PostCreditsClient } from '@/components/postcredits/PostCreditsClient';

export const metadata = {
  title: 'Post-Credit Scene Vault',
  description: 'Spoiler-gated mid-credit and post-credit scenes across the Marvel Cinematic Universe.',
};

export default function PostCreditsPage() {
  return <PostCreditsClient entries={POST_CREDITS_VAULT} />;
}
