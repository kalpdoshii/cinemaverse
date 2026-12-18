import type { Character, TimelineEvent, Title } from '@/data/schema';

export type WatchOrderMode =
  | 'release'
  | 'chronological'
  | 'phase'
  | 'character'
  | 'minimum-viable'
  | 'skip-safe';

export interface WatchOrderStep {
  order: number;
  title: Title;
  reason: string;
  essential: boolean;
}

const MINIMUM_VIABLE_IDS = new Set([
  'iron-man',
  'captain-america-the-first-avenger',
  'the-avengers',
  'captain-america-the-winter-soldier',
  'guardians-of-the-galaxy',
  'avengers-age-of-ultron',
  'captain-america-civil-war',
  'doctor-strange',
  'thor-ragnarok',
  'avengers-infinity-war',
  'avengers-endgame',
  'loki',
  'wandavision',
  'spider-man-no-way-home',
  'doctor-strange-in-the-multiverse-of-madness',
  'deadpool-wolverine',
  'thunderbolts',
  'the-fantastic-four-first-steps',
  'avengers-doomsday',
]);

export function buildWatchOrder(
  titles: Title[],
  events: TimelineEvent[],
  characters: Character[],
  options: {
    mode: WatchOrderMode;
    characterSlug?: string;
    includeLegacy?: boolean;
  }
): WatchOrderStep[] {
  const { mode, characterSlug, includeLegacy = false } = options;

  // Derive primary narrative in-universe sortKey (ignoring ancient cosmic prologues unless all events are ancient)
  const titleModernKey = new Map<string, number>();
  const titleFallbackKey = new Map<string, number>();
  for (const ev of events) {
    for (const tid of ev.titleIds ?? []) {
      const prevFall = titleFallbackKey.get(tid);
      if (prevFall === undefined || ev.sortKey < prevFall) {
        titleFallbackKey.set(tid, ev.sortKey);
      }
      if (ev.sortKey >= 1940) {
        const prevMod = titleModernKey.get(tid);
        if (prevMod === undefined || ev.sortKey < prevMod) {
          titleModernKey.set(tid, ev.sortKey);
        }
      }
    }
  }
  const getChronoKey = (t: Title) =>
    t.inUniverseSortKey ??
    titleModernKey.get(t.id) ??
    titleFallbackKey.get(t.id) ??
    Number(t.releaseDate.slice(0, 4) || 9999);

  let pool = titles.filter((t) =>
    includeLegacy ? true : t.canonStatus === 'mcu-core' || t.canonStatus === 'animated-alt'
  );

  if (mode === 'character' && characterSlug) {
    const ch = characters.find((c) => c.slug === characterSlug);
    const ids = new Set(ch?.appearanceIds ?? []);
    pool = titles.filter((t) => ids.has(t.id));
  } else if (mode === 'minimum-viable') {
    pool = titles.filter((t) => MINIMUM_VIABLE_IDS.has(t.id));
  } else if (mode === 'skip-safe') {
    // Include core Avengers, major turning-point crossovers, and flagship series
    pool = titles.filter(
      (t) =>
        t.canonStatus === 'mcu-core' &&
        (MINIMUM_VIABLE_IDS.has(t.id) || t.kind === 'film')
    );
  }

  const sorted = [...pool].sort((a, b) => {
    if (mode === 'chronological') {
      return getChronoKey(a) - getChronoKey(b) || a.releaseDate.localeCompare(b.releaseDate);
    }
    if (mode === 'phase') {
      const pa = a.phase ?? 99;
      const pb = b.phase ?? 99;
      return pa - pb || a.releaseDate.localeCompare(b.releaseDate);
    }
    return a.releaseDate.localeCompare(b.releaseDate);
  });

  return sorted.map((title, idx) => ({
    order: idx + 1,
    title,
    essential: MINIMUM_VIABLE_IDS.has(title.id),
    reason:
      mode === 'character'
        ? `Key appearance in ${characterSlug?.replace(/-/g, ' ') ?? 'character'} arc`
        : mode === 'chronological'
          ? `In-universe anchor (~${Math.floor(getChronoKey(title))})`
          : mode === 'minimum-viable'
            ? 'Core narrative pillar required for Saga continuity'
            : title.canonNote ?? `${title.canonStatus} release`,
  }));
}
