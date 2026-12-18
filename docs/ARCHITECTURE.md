# CINEMAVERSE — Architecture & Decision Records

## 1. Discovery Findings (Phase 0)
- **Workspace**: `c:\Users\kalpd\OneDrive\Desktop\cinemaverse` started as an empty directory (no existing user files, no `.git` repository).
- **Runtime**: Node.js `v22.14.0`, npm `11.21.1`, Windows OS.
- **Approach**: Greenfield Next.js (App Router) + TypeScript strict application built iteratively across Phases 0–9 with full verification gates after each phase.

## 2. System Architecture

### Layer Separation
1. **Data Layer (`src/data/`)**:
   - Strict Zod schemas in `src/data/schema/`.
   - Modular franchise directories in `src/data/franchises/<slug>/` exporting `franchise.ts`, `theme.ts`, `characters.ts`, `events.ts`, `scenes.ts`, `quiz.ts`.
   - Central registry (`src/data/franchises/index.ts`) aggregates all registered franchise modules so `generateStaticParams`, navigation, search, timeline, arena, and What-If consume franchises purely from data.
   - Adding a new franchise requires creating `src/data/franchises/<slug>/` and adding its import entry to `src/data/franchises/index.ts` (zero component or route changes).
2. **Domain & Infrastructure (`src/lib/`)**:
   - `motion/`: Motion tokens (`tokens.ts`), GSAP ScrollTrigger setup (`gsap.ts`), transition orchestration.
   - `quality/`: `QualityManager` measuring frame times & hardware hints, managing tiers (`high`, `medium`, `low`) with particle counts, DPR caps, and postprocessing toggles.
   - `api/`: `tmdb.ts` server-only client + in-memory/Next cache + exponential backoff + Zod validation + automatic `mock-adapter.ts` fallback when `TMDB_API_KEY` is absent.
   - `storage/`: `StorageAdapter` interface with `LocalStorageAdapter` default and optional `SupabaseStorageAdapter` stub/connector behind the same contract.
   - `a11y/`: Focus management, screen-reader live announcer, reduced-motion detection & override integration.
3. **State (`src/store/`)**:
   - Zustand stores for global user settings (sound, reducedMotion, quality, grain, goldEdgeCosmetic), transition state, and user progress (arena scores/achievements, discovered scene hotspots, unlocked secrets).
4. **Presentation & 3D (`src/components/`, `src/shaders/`)**:
   - `ui/`: Pure accessible primitives (`Button`, `GlassPanel`, `Tooltip`, `Dialog`, `Tabs`, `Slider`, `Skeleton`, `Scrim`).
   - `layout/`: `OrbitNav` (desktop radial + mobile thumb dock + keyboard/SR support), `ContextChip`, `SettingsPanel`, `Footer`, `TransitionProvider`.
   - `three/`: Dynamically imported (`ssr: false`) R3F `CanvasRoot`, `Portal`, `ParticleField`, `CameraRig`, `Fog`, `VolumetricBeam`, and procedural 3D scenes, each paired with WebGL2 capability detection, `webglcontextlost` recovery, ErrorBoundary, and a complete 2D/CSS/SVG fallback.

## 3. Architectural Decision Records (ADRs)

### ADR-001: Next.js App Router + Static-Friendly Data Routes
- **Decision**: Use Next.js App Router with `generateStaticParams()` for `/universes/[slug]`, `/characters/[slug]`, `/scenes/[slug]`, and `/arena/[game]`.
- **Rationale**: Ensures fast route transitions, clean SEO metadata/OG generation, and zero hardcoded franchise paths.

### ADR-002: Clear Separation Between GSAP and Framer Motion
- **Decision**: GSAP + ScrollTrigger drives scroll-linked storytelling and multi-beat cinematic timelines; Framer Motion drives React UI presence, layout animations, and Orbit Nav radial state transitions.
- **Rationale**: Prevents animation engine conflicts and keeps DOM/scroll choreography clean and reversible for reduced motion.

### ADR-003: Custom Procedural GLSL & Symbolic Geometry for 3D Assets
- **Decision**: Use original procedural geometry and custom `.glsl` vertex/fragment shaders (imported as typed strings via Next.js webpack/turbopack rules or TypeScript-wrapped GLSL modules) instead of copyrighted studio models or heavy external `.glb` downloads.
- **Rationale**: Guarantees legal compliance (zero copyrighted studio designs), keeps hub/scene payloads tiny (well under 4MB/6MB budgets), and maintains high FPS across devices.

### ADR-004: Server-Side TMDB & What-If API Proxy with Automatic Mock Adapter
- **Decision**: Keep `TMDB_API_KEY` and optional `ANTHROPIC_API_KEY` strictly on the server (`/api/tmdb`, `/api/what-if`). When absent, the API layer transparently switches to curated local mock data and authored What-If scenario templates, showing a subtle dev indicator.
- **Rationale**: Zero secret leakage, full offline/credential-free functionality, and deterministic testing.

### ADR-005: Storage Interface Pattern for Progress & Leaderboards
- **Decision**: Abstract persistence behind `StorageAdapter` (`getProgress`, `saveProgress`, `getLeaderboard`, `submitScore`). Default to `localStorage`; optionally activate Supabase when env credentials are provided.
- **Rationale**: Allows seamless upgrade to cloud persistence without refactoring Arena, Secrets, or Scenes modules.

### ADR-006: Complete 2D/CSS/SVG Fallback & Accessible Twin Views
- **Decision**: Every WebGL experience (Hub constellation, Universe portals, Character relationship graph, Inside the Scene) detects WebGL2 availability and context loss, seamlessly rendering a rich 2D/CSS/SVG experience and full keyboard-accessible list/table controls.
- **Rationale**: Meets WCAG 2.2 AA and guarantees zero broken experiences on low-power, headless, or WebGL-disabled environments.
