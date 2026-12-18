import type { Scene } from '@/data/schema';

export const starWarsScenes: Scene[] = [
  {
    slug: 'twin-sun-outpost',
    franchise: 'star-wars',
    title: 'Desert Outpost Beneath Twin Suns',
    mood: 'Amber horizon, sandstone dome, shimmering binary sunset',
    environmentPreset: 'desert-outpost',
    description:
      'An original arid rim-world terrace with twin solar orbs on the horizon, wind-carved arches, and a holoprojector beacon.',
    cameraStops: [
      { label: 'Dune Terrace', position: [0, 2.3, 8.2], target: [0, 1.4, -2] },
      { label: 'Holo Pedestal', position: [3.8, 1.7, 3.2], target: [0, 1.3, 0] },
    ],
    hotspots: [
      {
        id: 'sw-hs-suns',
        position: [0, 3.0, -5.0],
        title: 'Binary Horizon Orbs',
        lore: 'Twin stellar discs casting double shadows across sandstone moisture towers.',
        triviaId: 'sw-triv-1',
      },
      {
        id: 'sw-hs-kyber',
        position: [-2.1, 1.3, 0.5],
        title: 'Resonant Kyber Prism',
        lore: 'A living crystal humming gently when aligned toward the outer starfield.',
        secretId: 'secret-kyber-harmonic',
      },
      {
        id: 'sw-hs-holomap',
        position: [2.2, 1.2, 0.4],
        title: 'Hyperspace Astrogation Cone',
        lore: 'Azure light lanes charting safe jumps beyond the Outer Rim.',
      },
    ],
    trivia: [
      {
        id: 'sw-triv-1',
        question: 'What mineral powers and attunes a Jedi lightsaber blade?',
        options: ['Kyber crystal', 'Beskar alloy', 'Coaxium fuel', 'Carbonite'],
        answer: 'Kyber crystal',
        explanation: 'Force-attuned Kyber crystals focus energy and resonate with their wielder.',
      },
    ],
  },
];
