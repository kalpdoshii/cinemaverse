import { notFound } from 'next/navigation';
import { getAllFranchises, getAllQuestions } from '@/data/franchises';
import { generateMarvelArenaQuestions } from '@/lib/arena/questionGenerator';
import type { Question } from '@/data/schema';
import { ArenaGameClient } from '@/components/arena/ArenaGameClient';

const VALID_GAMES: Question['game'][] = ['clue', 'silhouette', 'dialogue', 'timeline', 'quiz'];

export function generateStaticParams() {
  return VALID_GAMES.map((game) => ({ game }));
}

export default async function ArenaGamePage({
  params,
  searchParams,
}: {
  params: Promise<{ game: string }>;
  searchParams: Promise<{ universe?: string }>;
}) {
  const { game } = await params;
  const { universe } = await searchParams;
  if (!VALID_GAMES.includes(game as Question['game'])) {
    notFound();
  }

  return (
    <ArenaGameClient
      game={game as Question['game']}
      questions={[...getAllQuestions(), ...generateMarvelArenaQuestions()]}
      franchises={getAllFranchises()}
      initialUniverse={universe ?? 'all'}
    />
  );
}
