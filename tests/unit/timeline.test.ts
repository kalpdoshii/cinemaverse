import { describe, expect, it } from 'vitest';
import { getAllEvents } from '@/data/franchises';
import { filterTimelineEvents, isItemInVirtualWindow } from '@/lib/timeline/filterEvents';

describe('Timeline filtering & virtualization', () => {
  it('filters events by universe, kind, and character', () => {
    const all = getAllEvents();
    const mcuOnly = filterTimelineEvents(all, {
      universe: 'mcu',
      eventType: 'all',
      era: 'all',
      character: 'all',
      kind: 'all',
    });
    expect(mcuOnly.every((e) => e.franchise === 'mcu')).toBe(true);

    const crossovers = filterTimelineEvents(all, {
      universe: 'all',
      eventType: 'all',
      era: 'all',
      character: 'all',
      kind: 'crossover',
    });
    expect(crossovers.length).toBeGreaterThanOrEqual(2);
    expect(crossovers.every((e) => e.kind === 'crossover')).toBe(true);
  });

  it('determines virtual window visibility with overscan', () => {
    expect(isItemInVirtualWindow(500, 240, { scrollLeft: 300, viewportWidth: 800 })).toBe(true);
    expect(isItemInVirtualWindow(2500, 240, { scrollLeft: 0, viewportWidth: 800 })).toBe(false);
  });
});
