import type { Scene } from '@/data/schema';

export const mcuScenes: Scene[] = [
  {
    slug: 'stark-observatory-rooftop',
    franchise: 'mcu',
    title: 'Rain-Lit Skyscraper Rooftop',
    mood: 'High-altitude midnight rain, cobalt arc beacons, metallic reflections',
    environmentPreset: 'rooftop-rain',
    description:
      'An original high-tech Manhattan landing platform bathed in rain and holographic telemetry, overlooking orbital beacons.',
    cameraStops: [
      { label: 'Landing Pad', position: [0, 3.2, 8.5], target: [0, 1.2, 0] },
      { label: 'Arc Core Pillar', position: [5.5, 2.4, 4.2], target: [0, 1.8, -1] },
      { label: 'Skyline Beacon', position: [-5.2, 4.2, -3.5], target: [0, 1.5, 0] },
    ],
    hotspots: [
      {
        id: 'mcu-hs-arc-beacon',
        position: [0, 1.9, -1.2],
        title: 'Clean-Energy Arc Beacon',
        lore: 'A self-sustaining palladium-free core projecting harmonic telemetry beams into the upper atmosphere.',
        triviaId: 'mcu-triv-1',
      },
      {
        id: 'mcu-hs-mobius-slate',
        position: [2.6, 1.0, 1.4],
        title: 'Inverted Mobius Slate',
        lore: 'Holographic equations modeling closed time-like curves and quantum anchor coordinates.',
        secretId: 'secret-mobius-echo',
      },
      {
        id: 'mcu-hs-shield-pedestal',
        position: [-2.7, 1.1, 1.2],
        title: 'Vibranium Alloy Sample',
        lore: 'Resonant kinetic-absorbing disc lattice shimmering beneath storm droplets.',
        triviaId: 'mcu-triv-2',
      },
    ],
    trivia: [
      {
        id: 'mcu-triv-1',
        question: 'Which geometric topology enabled quantum navigation back to fixed temporal anchors?',
        options: ['Inverted Mobius strip', 'Klein lattice', 'Hyperbolic cone', 'Lorenz spiral'],
        answer: 'Inverted Mobius strip',
        explanation: 'Modeling eigenvalue stability on an inverted Mobius strip unlocked safe quantum navigation.',
      },
      {
        id: 'mcu-triv-2',
        question: 'What rare metallic property makes the circular shield absorb impact without recoiling?',
        options: ['Kinetic vibration absorption', 'Magnetic inversion', 'Zero-point refraction', 'Thermal conversion'],
        answer: 'Kinetic vibration absorption',
        explanation: 'Vibranium absorbs and dissipates kinetic energy across its crystalline lattice.',
      },
    ],
  },
];
