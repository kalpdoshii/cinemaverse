export interface ScoreInput {
  correct: boolean;
  difficulty: 1 | 2 | 3;
  streakBefore: number;
  elapsedSeconds: number;
  hintsUsed: number;
  timersDisabled: boolean;
}

export interface ScoreResult {
  pointsEarned: number;
  newStreak: number;
}

const BASE_BY_DIFFICULTY: Record<1 | 2 | 3, number> = {
  1: 100,
  2: 150,
  3: 220,
};

export function calculateArenaScore(input: ScoreInput): ScoreResult {
  if (!input.correct) {
    return { pointsEarned: 0, newStreak: 0 };
  }

  const base = BASE_BY_DIFFICULTY[input.difficulty];
  const streakMultiplier = 1 + Math.min(input.streakBefore, 6) * 0.25;
  const speedMultiplier = input.timersDisabled
    ? 1
    : input.elapsedSeconds <= 5
      ? 1.4
      : input.elapsedSeconds <= 12
        ? 1.2
        : 1.0;

  const hintPenalty = input.hintsUsed * 25;
  const raw = Math.round(base * streakMultiplier * speedMultiplier) - hintPenalty;

  return {
    pointsEarned: Math.max(25, raw),
    newStreak: input.streakBefore + 1,
  };
}
