# CINEMAVERSE — Dependencies & Justifications

Every external dependency in `package.json` is listed below with its purpose.

| Package | Category | Justification |
|---|---|---|
| `next` | Core Framework | App Router, SSR/SSG (`generateStaticParams`), `next/font`, `next/image`, API routes |
| `react`, `react-dom` | Core UI | Required React 18/19 runtime for Next.js and R3F |
| `three`, `@types/three` | 3D / WebGL | Core WebGL rendering engine for portals, particle fields, and interactive 3D scenes |
| `@react-three/fiber` | 3D / React | Declarative React renderer for Three.js with lifecycle/disposal management |
| `@react-three/drei` | 3D Helpers | Camera controls, `Html`, `Float`, and instancing utilities for R3F scenes |
| `gsap` | Motion | ScrollTrigger scroll-storytelling and multi-beat intro/transition timelines |
| `framer-motion` | UI Motion | Declarative React UI state transitions, Orbit Nav radial menu, drawers, and dialogs |
| `zustand` | State | Lightweight global store for settings, transition state, and user progress |
| `zod` | Validation | Runtime validation for franchise data modules, quiz banks, TMDB/What-If APIs |
| `lucide-react` | Icons | Accessible, crisp vector icons for HUD controls, Orbit Nav fallback, and arena UI |
| `minisearch` | Search Index | Build-time & lazy-loaded client fuzzy full-text search across 400+ characters, titles, actors, artifacts, and events |
| `@tanstack/react-query` | Data Fetching | Consistent query caching, deduplication, and stale-while-revalidate state for client API requests |
| `tsx` (dev) | CLI Runner | Executes TypeScript ingestion scripts (`npm run ingest:marvel`) cleanly without separate compilation |
| `clsx`, `tailwind-merge` | Styling | Deterministic conditional class merging for Tailwind design system primitives |
| `tailwindcss`, `@tailwindcss/postcss` | Styling | Utility-first styling bound to centralized CSS design tokens |
| `typescript`, `@types/node`, `@types/react`, `@types/react-dom` | Tooling | Strict TypeScript type-checking |
| `eslint`, `eslint-config-next` | Linting | Next.js & accessibility/code-quality linting |
| `vitest`, `@vitejs/plugin-react`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom` | Unit Tests | Fast unit & component testing for schemas, scoring, timeline filters, and UI |
| `@playwright/test`, `@axe-core/playwright` | E2E & A11y | Automated end-to-end flows, multi-viewport screenshots, and WCAG 2.2 AA axe audits |
