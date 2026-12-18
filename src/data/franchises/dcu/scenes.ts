import type { Scene } from '@/data/schema';

export const dcuScenes: Scene[] = [
  {
    slug: 'watchtower-nexus',
    franchise: 'dcu',
    title: 'Orbital Watchtower Command',
    mood: 'High-orbit starlight, golden holographic globe, brushed steel stillness',
    environmentPreset: 'watchtower-nexus',
    description:
      'An orbital observation ring suspended above a curved blue horizon, anchoring planetary threat telemetry.',
    cameraStops: [
      { label: 'Command Deck', position: [0, 2.8, 8.2], target: [0, 1.2, 0] },
      { label: 'Solar Prism', position: [4.8, 2.2, 3.8], target: [0, 1.6, 0] },
      { label: 'Tactical Console', position: [-4.4, 2.0, 4.2], target: [0, 1.1, 0] },
    ],
    hotspots: [
      {
        id: 'dcu-hs-globe',
        position: [0, 1.8, 0],
        title: 'Planetary Threat Sphere',
        lore: 'Real-time atmospheric anomaly scanner linking Metropolis, Gotham, and oceanic trenches.',
        triviaId: 'dcu-triv-1',
      },
      {
        id: 'dcu-hs-lasso-vault',
        position: [-2.8, 1.2, -1.2],
        title: 'Hestia Resonance Pedestal',
        lore: 'Golden fiber filaments radiating warm harmonic light untouched by magnetic interference.',
        secretId: 'secret-golden-lasso',
      },
      {
        id: 'dcu-hs-krypton-codex',
        position: [2.7, 1.4, -1.0],
        title: 'Solar Capacitor Prism',
        lore: 'A crystalline lens tuned to yellow-star wavelengths for deep-space distress calibration.',
      },
    ],
    trivia: [
      {
        id: 'dcu-triv-1',
        question: 'Which star color fuels Kryptonian cellular abilities on Earth?',
        options: ['Yellow star', 'Red dwarf', 'Blue pulsar', 'White neutron star'],
        answer: 'Yellow star',
        explanation: 'Earth’s yellow sun charges Kryptonian cells, whereas Krypton orbited a red star.',
      },
    ],
  },
];
