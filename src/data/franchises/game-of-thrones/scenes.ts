import type { Scene } from '@/data/schema';

export const gotScenes: Scene[] = [
  {
    slug: 'frozen-wall-citadel',
    franchise: 'game-of-thrones',
    title: 'Frozen Citadel Battlement',
    mood: 'Glacial moonlight, brazier embers, wind-swept ice battlements',
    environmentPreset: 'frozen-citadel',
    description:
      'An original high ice parapet illuminated by iron fire-braziers overlooking frost-covered northern plains.',
    cameraStops: [
      { label: 'Ice Parapet', position: [0, 2.5, 8.0], target: [0, 1.3, 0] },
      { label: 'Brazier Hearth', position: [4.0, 1.9, 2.8], target: [0, 1.4, -1] },
    ],
    hotspots: [
      {
        id: 'got-hs-brazier',
        position: [-2.2, 1.3, 0.4],
        title: 'Dragonglass Signal Brazier',
        lore: 'Obsidian shards arranged around iron coals as a beacon along the northern watch.',
        triviaId: 'got-triv-1',
      },
      {
        id: 'got-hs-valyrian',
        position: [2.1, 1.4, 0.2],
        title: 'Folded Valyrian Blade',
        lore: 'Rippled dark steel retaining a razor edge unaffected by sub-zero frost.',
      },
      {
        id: 'got-hs-raven-post',
        position: [0, 1.8, -1.8],
        title: 'Northern Raven Perch',
        lore: 'Carved timber post bearing sealed parchment dispatches from Winterfell.',
      },
    ],
    trivia: [
      {
        id: 'got-triv-1',
        question: 'What mineral substance is known as "frozen fire" in High Valyrian?',
        options: ['Dragonglass (Obsidian)', 'Wildfire', 'Milk of the Poppy', 'Weirwood sap'],
        answer: 'Dragonglass (Obsidian)',
        explanation: 'Dragonglass is volcanic obsidian capable of shattering White Walkers.',
      },
    ],
  },
];
