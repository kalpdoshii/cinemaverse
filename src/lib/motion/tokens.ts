/**
 * Centralized motion language tokens for CINEMAVERSE.
 * All GSAP timelines, Framer Motion transitions, and CSS durations reference these constants.
 */

export const MOTION_EASE = {
  cineOutCss: 'cubic-bezier(0.16, 1, 0.3, 1)',
  cineInOutCss: 'cubic-bezier(0.76, 0, 0.24, 1)',
  cineOut: [0.16, 1, 0.3, 1] as const,
  cineInOut: [0.76, 0, 0.24, 1] as const,
  gsapOut: 'power4.out',
  gsapInOut: 'power3.inOut',
} as const;

export const MOTION_DURATION_MS = {
  micro: 150,
  ui: 350,
  scene: 900,
  cinematicMin: 1400,
  cinematic: 1600,
  cinematicMax: 2200,
  maxTransition: 1400,
} as const;

export const MOTION_DURATION = {
  micro: MOTION_DURATION_MS.micro / 1000,
  ui: MOTION_DURATION_MS.ui / 1000,
  scene: MOTION_DURATION_MS.scene / 1000,
  cinematic: MOTION_DURATION_MS.cinematic / 1000,
} as const;

export const MOTION_STAGGER = 0.06;

export function getTransitionTiming(reducedMotion: boolean, kind: 'portal' | 'wipe' | 'dissolve') {
  if (reducedMotion) {
    return { duration: MOTION_DURATION.micro, ease: MOTION_EASE.cineOut };
  }
  switch (kind) {
    case 'portal':
      return { duration: 1.1, ease: MOTION_EASE.cineInOut };
    case 'wipe':
      return { duration: 0.7, ease: MOTION_EASE.cineInOut };
    case 'dissolve':
      return { duration: MOTION_DURATION.ui, ease: MOTION_EASE.cineOut };
  }
}
