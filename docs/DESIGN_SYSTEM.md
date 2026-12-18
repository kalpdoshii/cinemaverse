# CINEMAVERSE — Visual Design System

## 1. Color Palette & Tokens

### Core Tokens
| Token | CSS Variable | Hex | Usage |
|---|---|---|---|
| Void | `--cv-void` | `#030308` | Deepest canvas background, intro void |
| Midnight | `--cv-midnight` | `#0A0B1E` | Primary background & atmospheric depth |
| Deep Indigo | `--cv-surface` | `#12143A` | Elevated glass panels & cards |
| Electric Blue | `--cv-electric` | `#2D6BFF` | Primary interactive highlight & focus aura |
| Violet | `--cv-violet` | `#8B4DFF` | Secondary glow, dimensional accents |
| Gold Accent | `--cv-gold` | `#D4AF37` | Sparingly: rewards, key labels, 1px hairlines, focus rings |
| Text Primary | `--cv-text-primary` | `#F3F4FF` | High-contrast body & display copy (>14:1 on Midnight) |
| Text Secondary | `--cv-text-secondary` | `#9EA3C7` | Muted labels, metadata (>6.5:1 on Midnight) |

### Universe Theme Overrides
Each franchise overrides four runtime tokens via CSS variables on the active universe scope and R3F uniform bindings:
- `--cv-u-accent`: Primary portal/rim accent hex
- `--cv-u-fog`: Atmospheric fog hex
- `--cv-u-particle`: Constellation particle tint hex
- `lightTemp`: Kelvin-inspired lighting temperature scalar

## 2. Typography
Self-hosted via `next/font/google` (downloaded/bundled at build time, zero external runtime font flicker):
- **Display**: `Cinzel` or `Syne` (high-contrast wide/cinematic display face) — `--font-display`, tight tracking (`-0.025em`), fluid sizing via `clamp()`.
- **UI & Body**: `Plus Jakarta Sans` — `--font-sans`, minimum `16px` (`1rem`), generous line-height (`1.6`).
- **Mono / HUD**: `JetBrains Mono` — `--font-mono`, uppercase micro-labels, coordinates, dates, telemetry.

## 3. Surfaces & Atmospheric Detail
- **Refined Glass**: `rgba(18, 20, 58, 0.56)` with `backdrop-filter: blur(18px)` and `1px` gradient borders (`rgba(243, 244, 255, 0.14)` to `rgba(212, 175, 55, 0.25)`).
- **Scrims**: Dedicated dark gradient scrims behind text overlaid on WebGL scenes to guarantee ≥ 4.5:1 contrast.
- **Gold Hairlines**: `1px` horizontal/vertical dividers with subtle radial fade.
- **Film Grain & Vignette**: Subtle SVG noise overlay (`opacity: 0.035`), toggleable in Settings, disabled if user prefers reduced visual noise.

## 4. Motion Language (`src/lib/motion/tokens.ts`)
- **Easings**:
  - `cineOut`: `cubic-bezier(0.16, 1, 0.3, 1)` (`[0.16, 1, 0.3, 1]`)
  - `cineInOut`: `cubic-bezier(0.76, 0, 0.24, 1)` (`[0.76, 0, 0.24, 1]`)
- **Durations**:
  - `micro`: `150ms` (0.15s)
  - `ui`: `350ms` (0.35s)
  - `scene`: `900ms` (0.9s)
  - `cinematic`: `1600ms` (1.4s–2.2s range)
- **Stagger**: `60ms` (`0.06s`) base stagger.
- **Reduced Motion**: All camera sweeps, parallax, particle drift, and shader wipes collapse to `150ms` opacity fades or static frames.

## 5. Accessibility Guardrails
- Minimum 44×44px touch targets on mobile and Orbit Nav controls.
- 2px high-contrast focus ring (`#D4AF37` or `#2D6BFF` with outer void halo).
- Zero flashing > 3Hz; photosensitivity notice displayed on the entry screen before starting.
