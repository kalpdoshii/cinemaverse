# CINEMAVERSE — Beyond the Screen

An immersive, interactive fan observatory celebrating interconnected fictional universes, characters, timelines, atmospheric 3D scenes, speculative What-If branches, and lore challenges.

> **Disclaimer**: Unofficial fan project, not affiliated with or endorsed by any studio or rights holder. All trademarks, character names, and universe titles belong to their respective owners.

## Features & Modules

- **Cinematic Intro & Constellation Hub (`/`)**: Session-aware 4-beat particle reveal with immediate Skip (`Esc`), audio toggle (muted by default), 9 symbolic WebGL portals, 2D accessible constellation fallback, and GSAP ScrollTrigger vignettes.
- **Universe Explorer (`/universes`, `/universes/[slug]`)**: Per-universe shader portals, theme overrides, featured figures, chronology nodes, and server-side TMDB/mock catalog metadata.
- **Character Archive (`/characters`, `/characters/[slug]`)**: Force-directed relationship constellation canvas, instant search, multi-facet filtering, 2–3 character side-by-side comparison matrix, radial stat charts, and interactive Evolution Slider.
- **Multiverse Timeline (`/timeline`)**: Virtualized horizontal parallel-track timeline with branching splits, crossover threads, drag/wheel/keyboard navigation, minimap, and event detail drawer contrasting in-universe vs. release dates.
- **Inside the Scene (`/scenes`, `/scenes/[slug]`)**: Original procedural 3D environments with camera rails, interactive hotspot artifacts, discovery tracker, unlocked trivia, and full list-view fallback.
- **What-If Machine (`/what-if`)**: 4-step guided speculative branch generator backed by `/api/what-if` (rate-limited, sanitized, authored-template fallback), clearly labeled **Fan Fiction / Hypothetical**, with shareable links and downloadable SVG cards.
- **Fan Challenge Arena (`/arena`, `/arena/[game]`)**: All 5 challenge modes (Clues, Silhouettes, Paraphrased Dialogue, Timeline Reconstruction, Franchise Quiz), difficulty tiers, streak/speed multipliers, hint penalties, untimed toggle, achievements, and leaderboard persistence.
- **Secrets Ledger (`/secrets`)**: 15 hidden secrets across keystrokes (`Konami` & `BEYOND`), scene hotspots, constellation clicks, orbital astrolabe gestures, time-of-day, arena streaks, and What-If runs—unlocking a secret 3D room, Universe-Zero teaser, and Gold-Edge cosmetic mode.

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
- `npm run typecheck` — Strict TypeScript check (`tsc --noEmit`)
- `npm run lint` — ESLint check
- `npm run test` — Run Vitest unit/component tests
- `npm run test:e2e` — Run Playwright E2E, responsive, and Axe accessibility tests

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
