import type { Scene } from '@/data/schema';

export const strangerThingsScenes: Scene[] = [
  {
    slug: 'hawkins-synth-basement',
    franchise: 'stranger-things',
    title: 'Neon-Lit 1980s Basement',
    mood: 'CRT monitor glow, string-light alphabet pulse, crimson rift mist',
    environmentPreset: 'neon-basement',
    description:
      'An original retro basement hideout featuring glowing tabletop dice, analog radio dials, and flickering wall lights.',
    cameraStops: [
      { label: 'Tabletop Corner', position: [0, 2.0, 7.2], target: [0, 1.0, 0] },
      { label: 'Signal Wall', position: [-3.8, 1.8, 3.0], target: [0, 1.6, -2.2] },
    ],
    hotspots: [
      {
        id: 'st-hs-d20',
        position: [0.4, 1.0, 0.8],
        title: 'Twenty-Sided Polyhedron',
        lore: 'Campaign miniature table where the Demogorgon got its code name from the Hawkins Party.',
        triviaId: 'st-triv-1',
      },
      {
        id: 'st-hs-walkie',
        position: [-2.2, 1.2, 0.2],
        title: 'Analog Supercom Radio',
        lore: 'Long-antenna handheld tuned nightly to frequency 353.',
        secretId: 'secret-upside-down-frequency',
      },
      {
        id: 'st-hs-bulb-wall',
        position: [0, 2.1, -2.0],
        title: 'Chromatic Bulb Matrix',
        lore: 'Warm tungsten bulbs pulsing in response to electromagnetic disturbances.',
      },
    ],
    trivia: [
      {
        id: 'st-triv-1',
        question: 'Which tabletop roleplaying game provided names like Demogorgon, Mind Flayer, and Vecna?',
        options: ['Dungeons & Dragons', 'Shadowrun', 'Call of Cthulhu', 'Cyberpunk 2020'],
        answer: 'Dungeons & Dragons',
        explanation: 'The Hawkins Party named Upside Down entities after D&D monsters.',
      },
    ],
  },
];
