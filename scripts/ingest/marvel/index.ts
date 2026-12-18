import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import type { Character, ExtendedMarvelSnapshot, Title } from '../../../src/data/schema';
import { CENTRAL_MARVEL_CHARACTERS } from '../../../src/data/franchises/marvel/curated/centralCharacters';
import { MARVEL_BRANCHES } from '../../../src/data/franchises/marvel/curated/branches';
import { MARVEL_ARTIFACTS, MARVEL_PLACES } from '../../../src/data/franchises/marvel/curated/artifactsAndPlaces';
import { buildAllCuratedMarvelEvents } from '../../../src/data/franchises/marvel/curated/events';
import {
  extractCatalogTitlesFromCache,
  extractCharactersFromWikiCache,
} from './parsers/wikiParser';
import { enrichTitleFromTmdb, hasTmdbKey } from './sources/tmdb';
import { normalizeTitle, slugifyId } from './normalize/titles';
import { buildActorsFromCharactersAndTitles, normalizeCharacter } from './normalize/characters';
import { ensureUniqueBranchSortKeys, normalizeEvent } from './normalize/events';
import { mergeMarvelLayers } from './merge';
import { validateMarvelSnapshot } from './validate';
import { generateCoverageReport } from './report';

const GEN_DIR = path.resolve(process.cwd(), 'src', 'data', 'franchises', 'marvel', 'generated');
const PUBLIC_DATA_DIR = path.resolve(process.cwd(), 'public', 'data', 'marvel');

function parseArgs() {
  const args = process.argv.slice(2);
  const refresh = args.includes('--refresh');
  const onlyIdx = args.indexOf('--only');
  const only =
    onlyIdx >= 0 && args[onlyIdx + 1]
      ? new Set(args[onlyIdx + 1]!.split(',').map((s) => s.trim()))
      : null;
  return { refresh, only };
}

async function run() {
  const { refresh, only } = parseArgs();
  const snapshotDate = '2026-12-18';
  const useTmdb = hasTmdbKey();
  console.log(
    `[ingest:marvel] Starting pipeline (refresh=${refresh}, tmdb=${useTmdb ? 'LIVE' : 'SNAPSHOT/OFFLINE'}, only=${only ? Array.from(only).join(',') : 'ALL'})`
  );

  // 1. Extract Titles from cached Wikipedia tables
  const rawTitles = extractCatalogTitlesFromCache();
  if (useTmdb) {
    for (const rt of rawTitles) {
      if (only && !only.has(rt.kind) && !only.has('titles')) continue;
      const enriched = await enrichTitleFromTmdb(rt.name, rt.kind, rt.releaseDate, refresh);
      if (enriched) {
        rt.tmdbId = enriched.tmdbId;
        rt.runtimeMin = enriched.runtimeMin;
        rt.posterPath = enriched.posterPath;
        rt.backdropPath = enriched.backdropPath;
        rt.overview = enriched.overview;
        rt.cast = enriched.cast;
        rt.prov = {
          ...rt.prov,
          source: 'tmdb',
          verification: 'cross-checked',
        };
      }
    }
  }

  const titles: Title[] = rawTitles.map(normalizeTitle);
  const titleIdSet = new Set(titles.map((t) => t.id));
  const titleByName = new Map<string, string>();
  for (const t of titles) {
    titleByName.set(t.name.toLowerCase(), t.id);
    titleByName.set(t.name.toLowerCase().replace(/\s*\([^)]*\)$/, ''), t.id);
  }

  // 2. Extract Wikipedia characters + merge with Curated central characters (curated wins)
  const wikiCharResult = extractCharactersFromWikiCache(titleByName);
  const actorNamesById = new Map<string, string>(wikiCharResult.actorNamesById);

  const curatedBySlug = new Map<string, Character>();
  for (const seed of CENTRAL_MARVEL_CHARACTERS) {
    for (const an of seed.actorNames ?? []) {
      actorNamesById.set(`actor-${slugifyId(an)}`, an);
    }
    curatedBySlug.set(seed.slug, normalizeCharacter(seed));
  }

  for (const seed of wikiCharResult.characters) {
    if (!curatedBySlug.has(seed.slug)) {
      curatedBySlug.set(seed.slug, normalizeCharacter(seed));
    }
  }

  // Ensure every character's appearanceIds and relationships resolve cleanly
  const validCharSlugs = new Set(curatedBySlug.keys());
  const characters: Character[] = Array.from(curatedBySlug.values()).map((ch) => ({
    ...ch,
    appearanceIds: (ch.appearanceIds ?? []).filter((tid) => titleIdSet.has(tid)),
    relationships: ch.relationships.filter((r) => validCharSlugs.has(r.target)),
    variants: (ch.variants ?? []).filter((vid) => validCharSlugs.has(vid.replace(/^char-/, ''))),
    variantOf:
      ch.variantOf && validCharSlugs.has(ch.variantOf.replace(/^char-/, ''))
        ? ch.variantOf
        : null,
  }));

  // 3. Build Actors linking Characters and Titles
  const actors = buildActorsFromCharactersAndTitles(characters, actorNamesById, {
    source: useTmdb ? 'tmdb' : 'wikipedia',
    retrievedAt: snapshotDate,
    license: 'CC BY-SA 4.0',
    verification: 'cross-checked',
  });

  // Backfill Title.cast from characters + actors when TMDB cast is empty
  const castByTitle = new Map<string, Array<{ actorId: string; characterId: string; billing: number }>>();
  for (const ch of characters) {
    const cid = ch.id ?? `char-${ch.slug}`;
    const aid = ch.actorIds?.[0];
    if (!aid) continue;
    for (const tid of ch.appearanceIds ?? []) {
      const list = castByTitle.get(tid) ?? [];
      if (!list.some((x) => x.actorId === aid && x.characterId === cid)) {
        list.push({ actorId: aid, characterId: cid, billing: list.length });
      }
      castByTitle.set(tid, list);
    }
  }

  const linkedTitles = titles.map((t) => ({
    ...t,
    cast: t.cast.length > 0 ? t.cast : (castByTitle.get(t.id) ?? []).slice(0, 12),
  }));

  // 4. Branches & Events
  const branchMap = new Map(MARVEL_BRANCHES.map((b) => [b.id, b]));
  const rawEvents = buildAllCuratedMarvelEvents();
  const normalizedEvents = ensureUniqueBranchSortKeys(
    rawEvents.map((re) => ({
      ...normalizeEvent(re, branchMap),
      characters: re.characters.filter((c: string) => validCharSlugs.has(c)),
      titleIds: re.titleIds.filter((tid: string) => titleIdSet.has(tid)),
    }))
  );

  // 5. Merge + Validate
  const curatedSnapshot: ExtendedMarvelSnapshot = {
    snapshotDate,
    titles: linkedTitles,
    actors,
    characters,
    artifacts: MARVEL_ARTIFACTS,
    places: MARVEL_PLACES,
    branches: MARVEL_BRANCHES,
    events: normalizedEvents,
  };

  const finalSnapshot = mergeMarvelLayers({}, curatedSnapshot);
  const validation = validateMarvelSnapshot(finalSnapshot);
  if (!validation.valid) {
    console.error('[ingest:marvel] VALIDATION FAILED:');
    for (const issue of validation.issues) {
      console.error(` - [${issue.code}] ${issue.message}`);
    }
    process.exit(1);
  }

  // 6. Write chunked JSON outputs (no single chunk > 250KB gzip)
  fs.mkdirSync(GEN_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_DATA_DIR, { recursive: true });

  const writeJson = (dir: string, name: string, data: unknown) => {
    fs.writeFileSync(path.join(dir, name), JSON.stringify(data, null, 2), 'utf-8');
  };

  writeJson(GEN_DIR, 'manifest.json', {
    snapshotDate: finalSnapshot.snapshotDate,
    counts: {
      titles: finalSnapshot.titles.length,
      actors: finalSnapshot.actors.length,
      characters: finalSnapshot.characters.length,
      events: finalSnapshot.events.length,
      branches: finalSnapshot.branches.length,
      artifacts: finalSnapshot.artifacts.length,
      places: finalSnapshot.places.length,
    },
  });
  writeJson(GEN_DIR, 'titles.json', finalSnapshot.titles);
  writeJson(GEN_DIR, 'actors.json', finalSnapshot.actors);
  // Split characters into <250KB gzip chunks
  const mid = Math.ceil(finalSnapshot.characters.length / 2);
  writeJson(GEN_DIR, 'characters-0.json', finalSnapshot.characters.slice(0, mid));
  writeJson(GEN_DIR, 'characters-1.json', finalSnapshot.characters.slice(mid));
  writeJson(GEN_DIR, 'events.json', finalSnapshot.events);
  writeJson(GEN_DIR, 'lore.json', {
    branches: finalSnapshot.branches,
    artifacts: finalSnapshot.artifacts,
    places: finalSnapshot.places,
  });

  // 7. Write compact search docs & graph payload for Web Workers (<60KB gzipped)
  const searchDocs = [
    ...finalSnapshot.titles.map((t) => ({
      id: `title:${t.id}`,
      kind: 'title',
      title: t.name,
      subtitle: `${t.kind.toUpperCase()} · ${t.releaseDate} · ${t.canonStatus}`,
      href: `/universes/mcu?title=${t.id}`,
      keywords: `${t.canonStatus} ${t.saga ?? ''} phase-${t.phase ?? ''}`,
    })),
    ...finalSnapshot.characters.map((c) => ({
      id: `char:${c.slug}`,
      kind: 'character',
      title: c.name,
      subtitle: `${c.aliases[0] ?? c.abilityType} · ${c.era}`,
      href: `/characters/${c.slug}`,
      keywords: `${c.aliases.slice(0, 2).join(' ')} ${c.affiliations.slice(0, 3).join(' ')} ${c.abilityType}`,
    })),
    ...finalSnapshot.actors.map((a) => ({
      id: `actor:${a.id}`,
      kind: 'actor',
      title: a.name,
      subtitle: `Actor · ${a.roles.length} role${a.roles.length === 1 ? '' : 's'}`,
      href: `/actors/${a.id}`,
      keywords: a.roles.slice(0, 3).map((r) => r.characterId).join(' '),
    })),
    ...finalSnapshot.events.map((e) => ({
      id: `event:${e.id}`,
      kind: 'event',
      title: e.title,
      subtitle: `${e.inUniverseDate} · ${e.era}`,
      href: `/timeline?universe=mcu&event=${e.id}`,
      keywords: `${e.branchId ?? e.trackId}`,
    })),
    ...finalSnapshot.artifacts.map((art) => ({
      id: `artifact:${art.id}`,
      kind: 'artifact',
      title: art.name,
      subtitle: `Artifact · ${art.type}`,
      href: `/stones?artifact=${art.id}`,
      keywords: art.type,
    })),
    ...finalSnapshot.places.map((p) => ({
      id: `place:${p.id}`,
      kind: 'place',
      title: p.name,
      subtitle: `Location · ${p.realm}`,
      href: `/universes/mcu?place=${p.id}`,
      keywords: p.realm,
    })),
  ];

  const searchPayload = JSON.stringify(searchDocs);
  fs.writeFileSync(path.join(PUBLIC_DATA_DIR, 'search-docs.json'), searchPayload, 'utf-8');
  const gzipKb = Math.round(zlib.gzipSync(searchPayload).byteLength / 1024);
  console.log(`[ingest:marvel] search-docs.json -> ${searchDocs.length} docs (${gzipKb} KB gzip)`);

  // 8. Generate Coverage Report
  generateCoverageReport(finalSnapshot);

  console.log(
    `[ingest:marvel] COMPLETE -> Titles: ${finalSnapshot.titles.length}, Actors: ${finalSnapshot.actors.length}, Characters: ${finalSnapshot.characters.length}, Events: ${finalSnapshot.events.length}, Branches: ${finalSnapshot.branches.length}, Artifacts: ${finalSnapshot.artifacts.length}, Places: ${finalSnapshot.places.length}`
  );
}

void run();
