import { describe, expect, it } from 'vitest';
import { calculateArenaScore } from '@/lib/arena/scoring';

describe('Fan Challenge Arena scoring', () => {
  it('awards base + streak + speed bonus and deducts hint penalties', () => {
    const fast = calculateArenaScore({
      correct: true,
      difficulty: 2,
      streakBefore: 2,
      elapsedSeconds: 4,
      hintsUsed: 0,
      timersDisabled: false,
    });
    // 150 * 1.5 (streak=2) * 1.4 (fast<=5s) = 315
    expect(fast.pointsEarned).toBe(315);
    expect(fast.newStreak).toBe(3);

    const withHint = calculateArenaScore({
      correct: true,
      difficulty: 1,
      streakBefore: 0,
      elapsedSeconds: 20,
      hintsUsed: 1,
      timersDisabled: true,
    });
    expect(withHint.pointsEarned).toBe(75);
  });

  it('resets streak on wrong answers', () => {
    const wrong = calculateArenaScore({
      correct: false,
      difficulty: 3,
      streakBefore: 4,
      elapsedSeconds: 3,
      hintsUsed: 0,
      timersDisabled: false,
    });
    expect(wrong.pointsEarned).toBe(0);
    expect(wrong.newStreak).toBe(0);
  });
});
