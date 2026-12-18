import type { Scene } from '@/data/schema';

export const arrowverseScenes: Scene[] = [
  {
    slug: 'star-city-bunker',
    franchise: 'arrowverse',
    title: 'Neon-Lit Subterranean Bunker',
    mood: 'Subterranean concrete, emerald monitor glow, kinetic training rig',
    environmentPreset: 'neon-basement',
    description:
      'An original underground operations bunker illuminated by emerald telemetry consoles and archery calibration targets.',
    cameraStops: [
      { label: 'Command Console', position: [0, 2.2, 7.5], target: [0, 1.2, 0] },
      { label: 'Archery Range', position: [-4.5, 2.0, 2.5], target: [0, 1.2, -2] },
    ],
    hotspots: [
      {
        id: 'av-hs-bow-rack',
        position: [-2.4, 1.4, -0.5],
        title: 'Carbon-Alloy Recurve',
        lore: 'Custom tensioned bow paired with programmable magnetic and grappling tips.',
        triviaId: 'av-triv-1',
      },
      {
        id: 'av-hs-breach-radar',
        position: [0, 1.6, -1.6],
        title: 'Dimensional Breach Array',
        lore: 'Vibrational frequency monitor detecting inter-Earth portals across frequencies.',
        secretId: 'secret-earth-prime-frequency',
      },
      {
        id: 'av-hs-salmon-ladder',
        position: [2.6, 1.8, 0.2],
        title: 'Vertical Rig Calibration',
        lore: 'Suspended steel rungs built for upper-body endurance drills.',
      },
    ],
    trivia: [
      {
        id: 'av-triv-1',
        question: 'Which island shaped Oliver Queen’s survival and archery discipline?',
        options: ['Lian Yu', 'Nanda Parbat', 'Corto Maltese', 'Themyscira'],
        answer: 'Lian Yu',
        explanation: 'Lian Yu ("Purgatory") was the North China Sea island where Oliver was stranded.',
      },
    ],
  },
];
