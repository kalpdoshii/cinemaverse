# CINEMAVERSE — Beyond the Screen

An immersive, interactive fan observatory celebrating interconnected fictional universes, characters, timelines, atmospheric 3D scenes, speculative What-If branches, and lore challenges.

> **Disclaimer**: Unofficial fan project, not affiliated with or endorsed by any studio or rights holder. All trademarks, character names, and universe titles belong to their respective owners.

## Features & Modules

- **Cinematic Intro & Constellation Hub (`/`)**: Session-aware 4-beat particle reveal with immediate Skip (`Esc`), audio toggle (muted by default), 9 symbolic WebGL portals with live dataset counts, 2D accessible constellation fallback, and GSAP ScrollTrigger vignettes.
- **Command Palette (`Ctrl/Cmd + K`)**: Off-main-thread Web Worker MiniSearch fuzzy index over 1,340+ Marvel titles, characters, actors, events, artifacts, and Observatory modules.
- **Universe Explorer (`/universes`, `/universes/[slug]`)**: Per-universe shader portals, theme overrides, featured figures, 113-title Marvel film/series/animation/multiverse catalog filterable by medium/canon/phase, and server-side TMDB/mock catalog metadata.
- **Character Archive v2 (`/characters`, `/characters/[slug]`, `/actors/[id]`)**: WebGL-instanced constellation clustered by team with 2D fallback, six-degrees connection pathfinder, instant search, multi-facet filtering, 2–3 character Compare Matrix, Variant/Actor cross-links, radial stat charts, and Evolution Slider.
- **Multiverse Timeline & Map (`/timeline`)**: Virtualized parallel-track timeline + interactive Multiverse Map (8 Marvel branches across Sacred Spine, TVA Void, What If...?, Earth-10005, Earth-828, Earth-838, and Spider-Nexus) with global branch filtering and Spoiler Shield.
- **Guided Chronicles (`/watch-order`, `/stones`, `/phases`, `/matrix`, `/variants`, `/post-credits`, `/profile`)**: Watch-Order Engine (Release, Chronological, Phase, Character Path, Minimum Viable, Skip-Safe), Infinity Stones Tracker, Phase & Saga Explorer, virtualized Appearance Matrix, Variant Explorer, Spoiler-Gated Post-Credit Scene Vault, and local-first Observatory Profile.
- **Inside the Scene (`/scenes`, `/scenes/[slug]`)**: Original procedural 3D environments with camera rails, interactive hotspot artifacts, discovery tracker, unlocked trivia, and full list-view fallback.
- **What-If Machine v2 (`/what-if`)**: 4-step guided speculative branch generator constrained to dataset entities & verified canon turning points, interactive SVG Nexus diagram linking to `/timeline`, prominent **Fan Fiction / Hypothetical** badge, saved run history, and shareable SVG cards.
- **Fan Challenge Arena (`/arena`, `/arena/[game]`)**: All 5 challenge modes backed by static curated banks + verified data-driven question generation (`questionGenerator.ts`, rarity-scaled difficulty, strictly excluding `unverified` items), streak/speed multipliers, hint penalties, untimed mode, achievements, and leaderboard persistence.
- **Secrets Ledger (`/secrets`)**: **26 hidden secrets** (15 Observatory + 11 Marvel-specific) across keystrokes (`Konami`, `BEYOND`, `PRUNE`/`TVA`), 3D scene hotspots, constellation pathfinding, Infinity Stones, Watch-Order milestones, Matrix filtering, and Arena mastery—unlocking **two secret 3D rooms** (`Projection Sanctum` and `TVA Time-Theater Sanctum`), `Universe-Zero` teaser, and Gold-Edge cosmetic mode.
- **PWA & Dynamic OG Cards**: Installable manifest, `/offline` shell with service worker `/sw.js`, and server-rendered character/observatory OpenGraph cards (`/api/og`).

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Environment Variables (`.env.example`)

All variables are optional. When absent, CINEMAVERSE automatically runs in **mock-data mode** with authored templates and `localStorage` persistence.

| Variable | Purpose |
|---|---|
| `TMDB_API_KEY` | Optional server-side TMDB API v3 key for live film/TV metadata |
| `ANTHROPIC_API_KEY` | Optional server-side key for What-If branch expansion (falls back to local templates) |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional Supabase project URL for cloud leaderboards |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional Supabase anon key |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL for OpenGraph metadata |

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Production build (`next build --webpack`)
- `npm run start` — Serve production build
- `npm run ingest:marvel` — Rebuild chunked Marvel JSON snapshot (`--only`, `--refresh` supported), MiniSearch docs & `docs/MARVEL_COVERAGE.md`
- `npm run typecheck` — Strict TypeScript check (`tsc --noEmit`)
- `npm run lint` — ESLint check
- `npm run test` — Run Vitest unit/component tests
- `npm run test:e2e` — Run Playwright E2E, responsive, perf, and Axe accessibility tests

## Adding a New Franchise

Adding a franchise requires **zero component or route changes**:
1. Create `src/data/franchises/<slug>/` with `theme.ts`, `franchise.ts`, `characters.ts`, `events.ts`, `scenes.ts`, `quiz.ts`, and `index.ts`.
2. Append your bundle to `REGISTERED_BUNDLES` in `src/data/franchises/index.ts`.
3. Run `npm run test` to validate schemas with Zod.

See [docs/DATA_GUIDE.md](docs/DATA_GUIDE.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for full details.

## Legal & Content Notes

- No copyrighted studio logos, posters, screenshots, audio tracks, or verbatim long quotes are embedded locally.
- 3D portals and scenes use original procedural geometry and custom GLSL shaders.
- When `TMDB_API_KEY` is provided, TMDB attribution is displayed alongside retrieved catalog data.
- Speculative storylines in `/what-if` are labeled **Fan Fiction / Hypothetical**.
