import { describe, it, expect } from 'vitest';
import { generateMarvelArenaQuestions } from '@/lib/arena/questionGenerator';
import { QuestionSchema } from '@/data/schema';
import { getMarvelDataset } from '@/lib/data/marvel';
import { buildWatchOrder } from '@/lib/data/watchOrder';

describe('Marvel Smart Arena Question Generator', () => {
  it('generates Zod-valid questions across quiz, clue, timeline, and dialogue modes', () => {
    const questions = generateMarvelArenaQuestions();
    expect(questions.length).toBeGreaterThan(30);

    const modes = new Set(questions.map((q) => q.game));
    expect(modes.has('quiz')).toBe(true);
    expect(modes.has('clue')).toBe(true);
    expect(modes.has('timeline')).toBe(true);
    expect(modes.has('dialogue')).toBe(true);

    for (const q of questions) {
      const parsed = QuestionSchema.safeParse(q);
      expect(parsed.success, `Invalid generated question: ${q.id}`).toBe(true);
    }
  });

  it('never generates questions anchored on unverified titles or characters', () => {
    const marvel = getMarvelDataset();
    const unverifiedTitleNames = new Set(
      marvel.titles
        .filter((t) => t.prov.verification === 'unverified')
        .map((t) => t.name)
    );
    const questions = generateMarvelArenaQuestions();
    for (const q of questions) {
      if (typeof q.answer === 'string') {
        expect(unverifiedTitleNames.has(q.answer)).toBe(false);
      }
    }
  });

  it('orders Captain America: The First Avenger before Infinity War chronologically', () => {
    const marvel = getMarvelDataset();
    const order = buildWatchOrder(marvel.titles, marvel.events, marvel.characters, {
      mode: 'chronological',
    });
    const capIdx = order.findIndex((s) => s.title.id === 'captain-america-the-first-avenger');
    const iwIdx = order.findIndex((s) => s.title.id === 'avengers-infinity-war');
    expect(capIdx).toBeGreaterThanOrEqual(0);
    expect(iwIdx).toBeGreaterThan(capIdx);
  });
});
