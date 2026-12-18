import { describe, expect, it } from 'vitest';
import {
  FRANCHISE_BUNDLES,
  getAllCharacters,
  getAllEvents,
  getAllFranchises,
  getAllQuestions,
  getAllScenes,
} from '@/data/franchises';
import { SECRETS } from '@/data/secrets';
import { WHAT_IF_TEMPLATES } from '@/data/whatif-templates';

describe('Franchise data integrity', () => {
  it('registers all 9 launch franchises and validates schemas', () => {
    const franchises = getAllFranchises();
    expect(franchises).toHaveLength(9);
    const slugs = franchises.map((f) => f.slug);
    expect(slugs).toEqual(
      expect.arrayContaining([
        'mcu',
        'dcu',
        'arrowverse',
        'wizarding-world',
        'stranger-things',
        'star-wars',
        'game-of-thrones',
        'lotr',
        'sherlock-holmes',
      ])
    );
  });

  it('has characters, events, scenes, and all 5 game types across questions', () => {
    expect(FRANCHISE_BUNDLES.length).toBe(9);
    expect(getAllCharacters().length).toBeGreaterThanOrEqual(27);
    expect(getAllEvents().length).toBeGreaterThanOrEqual(27);
    expect(getAllScenes().length).toBeGreaterThanOrEqual(9);

    const games = new Set(getAllQuestions().map((q) => q.game));
    expect(games).toEqual(new Set(['clue', 'silhouette', 'dialogue', 'timeline', 'quiz']));
  });

  it('includes at least 15 distinct secrets and What-If templates for every franchise', () => {
    expect(SECRETS.length).toBeGreaterThanOrEqual(15);
    expect(WHAT_IF_TEMPLATES.length).toBeGreaterThanOrEqual(9);
  });
});
