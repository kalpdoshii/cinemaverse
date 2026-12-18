# CINEMAVERSE — Data & Extensibility Guide

## 1. Franchise Registry Architecture
All franchises live in `src/data/franchises/<slug>/` and are validated at build/test time against Zod schemas in `src/data/schema/`.

### Required Files per Franchise
1. `theme.ts` — `UniverseTheme` tokens (`accent`, `fog`, `particle`, `lightTemp`, `portal` geometry & shader preset).
2. `franchise.ts` — `Franchise` metadata (`slug`, `name`, `tagline`, `tmdb` optional IDs, `sceneSlugs`, overview copy).
3. `characters.ts` — `Character[]` with abilities (0–5), affiliations, appearances, relationships, and evolution periods.
4. `events.ts` — `TimelineEvent[]` with `inUniverseDate`, `sortKey`, `releaseRef`, `trackId`, `branchOf`, `kind` (`canon` | `alternate` | `crossover`), `crossoverWith`.
5. `scenes.ts` — `Scene[]` with mood, procedural environment preset, camera rails, and interactive `hotspots` (lore + optional `secretId` / `triviaId`).
6. `quiz.ts` — `Question[]` across all 5 game types (`clue`, `silhouette`, `dialogue`, `timeline`, `quiz`) and difficulties `1 | 2 | 3`.
7. `index.ts` — Exports a typed `FranchiseBundle` object.

## 2. How to Add a New Franchise (Zero Component/Route Changes)
1. Copy `src/data/franchises/_template` (or an existing franchise folder) to `src/data/franchises/<new-slug>/`.
2. Populate `theme.ts`, `franchise.ts`, `characters.ts`, `events.ts`, `scenes.ts`, `quiz.ts`, and `index.ts`.
3. Register the new bundle in `src/data/franchises/index.ts`.
4. Run `npm run test` to validate all data against Zod schemas.
5. Rebuild or start dev — `/universes/<new-slug>`, `/characters/<new-slug>`, `/timeline`, `/scenes/<scene-slug>`, `/arena`, and `/what-if` automatically pick up the new universe.

## 3. Legal & Content Guardrails
- Original symbolic 3D visuals only (abstract geometry, particles, lighting).
- Dialogue challenges use original paraphrased descriptions or brief evocative prompts—never long verbatim copyrighted quotes.
- TMDB API is queried exclusively server-side when `TMDB_API_KEY` is configured; responses are validated, cached, and attributed. Without a key, the mock adapter serves original placeholder metadata with a subtle dev indicator.
- All What-If outputs carry an explicit **Fan Fiction / Hypothetical** badge.

## 4. Repeatable Marvel Ingestion Pipeline (`scripts/ingest/marvel/`)
The Marvel dataset uses a deterministic two-layer pipeline:
1. **Generated Layer (`src/data/franchises/marvel/generated/`)**: Machine-written chunked JSON (`manifest.json`, `titles.json`, `actors.json`, `characters-0.json`, `characters-1.json`, `events.json`, `lore.json`) plus `public/data/marvel/search-docs.json` (~39 KB gzipped MiniSearch payload). Never hand-edit generated files.
2. **Curated Layer (`src/data/franchises/marvel/curated/`)**: Human/observatory-authored `branches.ts`, `artifactsAndPlaces.ts`, `centralCharacters.ts`, `events.ts`, and `postCredits.ts`. Curated entries override generated stubs and preserve `Provenance`.

### Refreshing Data
```bash
# Re-merge, validate referential integrity, and regenerate docs/MARVEL_COVERAGE.md from cached snapshot
npm run ingest:marvel

# Re-fetch live Wikipedia CC BY-SA 4.0 tables and/or TMDB lists (requires optional TMDB_API_KEY in .env.local)
npm run ingest:marvel -- --refresh
```

### Extending Other Franchises With the Same Pipeline
1. Create a curated folder `src/data/franchises/<slug>/curated/` and raw normalizer script following `scripts/ingest/marvel/normalize/`.
2. Output chunked JSON to `src/data/franchises/<slug>/generated/` validated against `ExtendedMarvelSnapshotSchema` or `FranchiseBundle` Zod schemas.
3. Expose typed cached selectors in `src/lib/data/<slug>.ts` so UI components import strictly via the DAL rather than loading large raw blobs on the client.
4. Keep `unverified` or unreleased fields marked `verification: 'unverified'` (`null` runtime/dates) so `questionGenerator.ts` automatically excludes them from trivia.
