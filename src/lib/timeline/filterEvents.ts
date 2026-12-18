import type { TimelineEvent } from '@/data/schema';

export interface TimelineFilters {
  universe: string;
  eventType: string;
  era: string;
  character: string;
  kind: 'all' | 'canon' | 'alternate' | 'crossover';
}

export function filterTimelineEvents(
  events: TimelineEvent[],
  filters: TimelineFilters
): TimelineEvent[] {
  return events.filter((ev) => {
    if (filters.universe !== 'all' && ev.franchise !== filters.universe) return false;
    if (filters.eventType !== 'all' && ev.eventType !== filters.eventType) return false;
    if (filters.era !== 'all' && ev.era !== filters.era) return false;
    if (filters.character !== 'all' && !ev.characters.includes(filters.character)) return false;
    if (filters.kind !== 'all' && ev.kind !== filters.kind) return false;
    return true;
  });
}

export interface VirtualWindow {
  scrollLeft: number;
  viewportWidth: number;
  overscan?: number;
}

export function isItemInVirtualWindow(
  itemX: number,
  itemWidth: number,
  win: VirtualWindow
): boolean {
  const overscan = win.overscan ?? 260;
  const minX = win.scrollLeft - overscan;
  const maxX = win.scrollLeft + win.viewportWidth + overscan;
  return itemX + itemWidth >= minX && itemX <= maxX;
}
