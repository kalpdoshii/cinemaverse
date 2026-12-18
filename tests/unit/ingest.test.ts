import { describe, expect, it } from 'vitest';
import { normalizeTitle, inferSaga } from '../../scripts/ingest/marvel/normalize/titles';
import { normalizeCharacter } from '../../scripts/ingest/marvel/normalize/characters';
import { ensureUniqueBranchSortKeys } from '../../scripts/ingest/marvel/normalize/events';
import { validateMarvelSnapshot } from '../../scripts/ingest/marvel/validate';
import { mergeMarvelLayers } from '../../scripts/ingest/marvel/merge';
import type { ExtendedMarvelSnapshot } from '@/data/schema';

describe('Marvel ingestion normalizers, merge, and validator (fixture-based)', () => {
  const prov = {
    source: 'curated' as const,
    verification: 'verified' as const,
    retrievedAt: '2026-12-18',
  };

  it('normalizes titles, characters, and ensures unique sortKeys per branch', () => {
    const t = normalizeTitle({
      id: 'iron-man-2008',
      kind: 'film',
      name: 'Iron Man',
      phase: 1,
      saga: inferSaga(1),
      releaseDate: '2008-05-02',
      runtimeMin: 126,
      canonStatus: 'mcu-core',
      cast: [{ actorName: 'Robert Downey Jr.', characterName: 'Tony Stark', billing: 0 }],
      prov,
    });
    expect(t.saga).toBe('infinity');
    expect(t.cast[0]?.actorId).toBe('actor-robert-downey-jr');

    const ch = normalizeCharacter({
      slug: 'tony-stark',
      name: 'Tony Stark',
      summary: 'Genius engineer who forged armored flight suits to protect Earth across cosmic conflicts.',
      affiliations: ['Avengers'],
      abilityType: 'Tech',
      era: 'Infinity Saga',
      appearances: [{ title: 'Iron Man', kind: 'film', year: 2008, titleId: 'iron-man-2008' }],
      appearanceIds: ['iron-man-2008'],
      firstAppearance: 'iron-man-2008',
      actorNames: ['Robert Downey Jr.'],
      prov,
    });
    expect(ch.id).toBe('char-tony-stark');

    const deduped = ensureUniqueBranchSortKeys([
      {
        id: 'e1',
        franchise: 'mcu',
        title: 'Event 1',
        inUniverseDate: '2008',
        sortKey: 2008,
        trackId: 'sacred',
        branchId: 'sacred',
        kind: 'canon',
        eventType: 'origin',
        era: 'Phase 1',
        characters: ['tony-stark'],
        summary: 'First armor flight over Malibu coast.',
      },
      {
        id: 'e2',
        franchise: 'mcu',
        title: 'Event 2',
        inUniverseDate: '2008',
        sortKey: 2008,
        trackId: 'sacred',
        branchId: 'sacred',
        kind: 'canon',
        eventType: 'revelation',
        era: 'Phase 1',
        characters: ['tony-stark'],
        summary: 'Stark reveals Iron Man identity to press.',
      },
    ]);
    expect(deduped[0]!.sortKey).not.toBe(deduped[1]!.sortKey);
  });

  it('merges generated and curated layers deterministically and detects broken refs', () => {
    const validSnap: ExtendedMarvelSnapshot = {
      snapshotDate: '2026-12-18',
      titles: [
        normalizeTitle({
          id: 'iron-man-2008',
          kind: 'film',
          name: 'Iron Man',
          phase: 1,
          saga: 'infinity',
          releaseDate: '2008-05-02',
          canonStatus: 'mcu-core',
          cast: [{ actorName: 'Robert Downey Jr.', characterName: 'Tony Stark', billing: 0 }],
          prov,
        }),
      ],
      actors: [
        {
          id: 'actor-robert-downey-jr',
          name: 'Robert Downey Jr.',
          tmdbId: null,
          roles: [{ characterId: 'char-tony-stark', titleIds: ['iron-man-2008'] }],
          prov,
        },
      ],
      characters: [
        normalizeCharacter({
          slug: 'tony-stark',
          name: 'Tony Stark',
          summary: 'Genius engineer who forged armored flight suits to protect Earth across cosmic conflicts.',
          affiliations: ['Avengers'],
          abilityType: 'Tech',
          era: 'Infinity Saga',
          appearances: [{ title: 'Iron Man', kind: 'film', year: 2008, titleId: 'iron-man-2008' }],
          appearanceIds: ['iron-man-2008'],
          firstAppearance: 'iron-man-2008',
          actorNames: ['Robert Downey Jr.'],
          prov,
        }),
      ],
      artifacts: [],
      places: [],
      branches: [{ id: 'sacred', name: 'Sacred Timeline', kind: 'sacred' }],
      events: [],
    };

    const merged = mergeMarvelLayers({ titles: [] }, validSnap);
    const check = validateMarvelSnapshot(merged);
    expect(check.valid).toBe(true);

    const broken: ExtendedMarvelSnapshot = {
      ...validSnap,
      events: [
        {
          id: 'bad-ev',
          franchise: 'mcu',
          title: 'Bad Ref',
          inUniverseDate: '2010',
          sortKey: 2010,
          trackId: 'non-existent-branch',
          branchId: 'non-existent-branch',
          kind: 'canon',
          eventType: 'origin',
          era: 'Phase 1',
          characters: ['missing-char'],
          summary: 'Broken referential integrity fixture test.',
        },
      ],
    };
    const badCheck = validateMarvelSnapshot(broken);
    expect(badCheck.valid).toBe(false);
    expect(badCheck.issues.some((i) => i.code === 'EVENT_MISSING_BRANCH')).toBe(true);
    expect(badCheck.issues.some((i) => i.code === 'EVENT_MISSING_CHAR')).toBe(true);
  });
});
