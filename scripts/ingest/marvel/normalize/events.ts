import type { Branch, Provenance, TimelineEvent } from '../../../../src/data/schema';

export interface RawEventSeed {
  id: string;
  title: string;
  inUniverseDate: string;
  sortKey: number;
  releaseRef?: string;
  branchId: string;
  kind: 'canon' | 'alternate' | 'crossover';
  eventType: 'origin' | 'conflict' | 'convergence' | 'turning-point' | 'revelation';
  era: string;
  characters: string[];
  titleIds: string[];
  crossoverWith?: string[];
  consequences?: string[];
  sourceNote?: string;
  spoilerTier?: 'none' | 'moderate' | 'major';
  summary: string;
  prov: Provenance;
}

export function normalizeEvent(
  raw: RawEventSeed,
  branchLookup: Map<string, Branch>
): TimelineEvent {
  const branch = branchLookup.get(raw.branchId);
  return {
    id: raw.id,
    franchise: 'mcu',
    title: raw.title,
    inUniverseDate: raw.inUniverseDate,
    sortKey: raw.sortKey,
    releaseRef: raw.releaseRef,
    trackId: raw.branchId,
    branchId: raw.branchId,
    branchOf: branch?.parent ?? undefined,
    kind: raw.kind,
    eventType: raw.eventType,
    era: raw.era,
    characters: raw.characters,
    titleIds: raw.titleIds,
    crossoverWith: raw.crossoverWith,
    consequences: raw.consequences,
    sourceNote: raw.sourceNote,
    spoilerTier: raw.spoilerTier ?? 'none',
    summary: raw.summary,
    prov: raw.prov,
  };
}

/**
 * Ensures strict uniqueness of sortKey per branch deterministically without modifying semantic order.
 */
export function ensureUniqueBranchSortKeys(events: TimelineEvent[]): TimelineEvent[] {
  const seen = new Map<string, Set<number>>();
  return events.map((ev) => {
    const bId = ev.branchId ?? ev.trackId;
    const used = seen.get(bId) ?? new Set<number>();
    let key = ev.sortKey;
    while (used.has(key)) {
      key = Number((key + 0.001).toFixed(4));
    }
    used.add(key);
    seen.set(bId, used);
    return key === ev.sortKey ? ev : { ...ev, sortKey: key };
  });
}
