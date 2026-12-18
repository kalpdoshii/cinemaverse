# CINEMAVERSE — P0 Honest Audit & Upgrade Backlog

**Audit Date**: 2026-12-18  
**Viewports Inspected**: Desktop (`1440×900`) and Mobile (`390×844`) across all 12 core routes (screenshots in `docs/screenshots/audit/`).  
**Baseline Checks**:
- `npm run typecheck` (`tsc --noEmit`): Pass (0 errors)
- `npm run lint` (`eslint .`): Pass (0 errors)
- `npm run test` (`vitest run`): Pass (4 files, 10 tests)
- `npm run build` (`next build --webpack`): Pass (66 static/SSG/dynamic routes)
- Console errors across 12 routes × 2 viewports: **0 errors**, **0 horizontal overflow**.
- `TMDB_API_KEY`: Not configured in `.env.local` or shell environment (mock mode active). Wikipedia REST API reachable (`200`); Wikidata SPARQL reachable with custom `User-Agent`.

---

## 1. Skeptical Art Director Critique & Module Scores (1–10)

> Honest baseline scoring before Phase 2 upgrades. Accessibility and basic cleanliness are solid, but visual distinction, data depth, and advanced interaction lag behind an Awwwards-caliber observatory.

| Module | Visual Impact | Interaction Depth | Data Depth | Performance | Accessibility | Honest Assessment |
|---|---:|---:|---:|---:|---:|---|
| **A. Intro & Hub (`/`)** | 6 | 5 | 2 | 7 | 9 | 9 portals in one elliptical ring with a single HUD card and pill row; portals show tiny static counts (`4 Characters · 5 Events`), no scroll-velocity reactivity, and generic below-fold vignette stacks. |
| **B. Universe Explorer (`/universes`, `/universes/[slug]`)** | 5 | 4 | 2 | 7 | 9 | Below the hero, `/universes/mcu` falls back to uniform 3-column card grids (`Featured Figures`). No Phase/Saga breakdown, no posters/backdrops, no reality-specific transition shaders. |
| **C. Character Archive (`/characters`, `/characters/[slug]`)** | 5 | 5 | 2 | 7 | 9 | Only 28 characters total (4 in MCU). 2D `<canvas>` graph works for 28 nodes but cannot scale to 400+ characters, lacks WebGL instancing/workers, team clustering, path-finding, Actor entities, or Variant side-by-side views. |
| **D. Multiverse Timeline (`/timeline`)** | 5 | 5 | 2 | 7 | 9 | Only 5 MCU events. Select box truncates `"Canon + Alternate + Crosso..."`. Contains a spacing typo (`timelessForce`). Lacks an interactive Multiverse Map (TVA pruning, Nexus nodes), branch filtering across the app, or Watch-Order integration. |
| **E. Inside the Scene (`/scenes`, `/scenes/[slug]`)** | 4 | 4 | 3 | 8 | 9 | Visually sparse: two rectangular pillars, one torus ring, and three octahedron hotspots floating over a flat disc. Lacks architectural silhouettes, atmospheric depth/rain/particles, or artifact/stone tracking. |
| **F. What-If Machine (`/what-if`)** | 4 | 4 | 3 | 9 | 9 | Clean 4-step form, but outputs plain stacked text boxes with no visual branch diagram tied to the Multiverse Map, and only 1 template per franchise. |
| **G. Fan Challenge Arena (`/arena`, `/arena/[game]`)** | 4 | 5 | 2 | 9 | 9 | Index page is a uniform 3×2 template card grid (`9 Challenges` repeated 5 times). Questions are tiny static arrays (1 per game per franchise) instead of dynamically generated from verified dataset entities. |
| **H. Secrets Ledger (`/secrets`)** | 5 | 5 | 4 | 9 | 9 | 15 secrets exist and work, with an interactive Astrolabe and basic 3D room, but lacks Marvel-specific deep lore secrets (Infinity Stones, TVA room, Watch-Order & branch completion). |

---

## 2. Concrete Weaknesses Identified

1. **Severely Thin Dataset (Critical Gap)**:
   - MCU currently has **4 characters**, **5 events**, **1 scene**, and **5 quiz questions**—nowhere near the complete Marvel slate (all theatrical films, Disney+ series, animation, specials, legacy/adjacent Marvel TV/Defenders/Sony/Fox with `canonStatus`, 400+ characters, 150+ timeline events, actors, teams, variants, artifacts, and locations).
   - No automated ingestion pipeline (`scripts/ingest/marvel/`), no provenance tracking, and no unverified-field flagging.
2. **Template-Like Layouts Below the Fold**:
   - `/universes`, `/universes/[slug]`, `/arena`, and `/characters` rely heavily on uniform 3-column card grids (`grid-cols-3`) instead of editorial, asymmetric, image/data-led compositions with oversized phase numerals and kinetic typography.
3. **Shallow Transitions & Camera Drama**:
   - `TransitionProvider` uses a generic CSS circle scale/wipe instead of universe-specific reality-shift shader treatments (e.g., multiversal rift, TVA pruning line, dimensional ripple).
4. **Missing Powerhouse Features (B2)**:
   - No global `Ctrl/Cmd+K` Command Palette or pre-built search index.
   - No Watch-Order Engine (Release / Chronological / Phase / Character paths / MVO).
   - No Multiverse Map, Infinity Stones Tracker, Appearance Matrix, Phase & Saga Explorer, Variant Explorer, Actor pages, Post-Credit Scene Vault, Spoiler Shield, Personal Profile, or PWA/offline shell.
5. **Engineering Scale Readiness**:
   - No Web Workers for force-graph layout or search indexing, no chunked lazy data loading (`src/lib/data/` DAL), no `?debug=1` performance HUD, and no automated 30-navigation memory leak verification.

---

## 3. Prioritized Upgrade Backlog (Phases P1–P7)

- **P1 — Data Foundation**: Extend Zod schemas (`CanonStatus`, `Provenance`, `Title`, `Actor`, `Character` extensions, `Artifact`, `Place`, `TimelineEvent` extensions, `Branch`), build typed Data Access Layer (`src/lib/data/`), build `scripts/ingest/marvel/` skeleton + unit tests with fixtures.
- **P2 — Complete Marvel Dataset Ingestion**: Fetch & cross-check live structured data (Wikipedia/Wikidata APIs + optional TMDB client with `.cache/` and snapshot fallback) covering MCU films, Disney+ series, animation, specials/shorts, and legacy/adjacent canons (`mcu-core`, `mcu-adjacent`, `legacy-tv`, `sony`, `fox`, `animated-alt`, `disputed`), 400+ characters, 150+ events, actors, teams, variants, Infinity Stones, artifacts, and locations, plus auto-generated `docs/MARVEL_COVERAGE.md`.
- **P3 — Scale Infrastructure**: Build-time MiniSearch index chunk, Web Worker for force-directed graph & pathfinding, list/table virtualization, global `Ctrl/Cmd+K` Command Palette, `QualityManager` Ultra/High/Medium/Low/Fallback + `?debug=1` FPS/memory HUD.
- **P4 — Core Experience Upgrades**: Universe-specific reality-shift shader transitions, Living Hub v2 with live Marvel stats & scroll-velocity response, kinetic editorial typography (removing generic card grids), Character Constellation v2 (WebGL instanced nodes + team clustering + BFS path-finding + mobile list/card mode), Multiverse Map + Timeline branch filtering, Appearance Matrix (`character × title` virtualized heatmap + accessible table), and upgraded Inside the Scene dioramas.
- **P5 — Advanced Marvel & Multiverse Modules**: Watch-Order Engine (with progress checklist), Infinity Stones Tracker, Phase & Saga Explorer, Variant Explorer, Actor ↔ Character pages, Post-Credit Scene Vault, Global Spoiler Shield, and Personal Profile.
- **P6 — Smarter Arena, What-If v2 & Marvel Secrets**: Data-driven question generator (rarity-scaled difficulty, verified fields only), constrained What-If v2 linked to Multiverse Map branches, and 10+ new Marvel-specific secrets (Infinity Stones, TVA room, branch/watch-order milestones).
- **P7 — Polish & Hardening**: PWA manifest + service worker + `/offline`, dynamic OG images for character/event pages, 30-route memory leak test, full Playwright E2E + Axe WCAG 2.2 AA audit, desktop/mobile screenshots + `docs/perf/` metrics, and final `docs/PROGRESS.md` report.
