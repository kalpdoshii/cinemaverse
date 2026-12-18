import type { Scene } from '@/data/schema';

export const lotrScenes: Scene[] = [
  {
    slug: 'misty-shire-hill',
    franchise: 'lotr',
    title: 'Misty Shire Hillside',
    mood: 'Morning emerald mist, lanterned round doorway, golden fireflies',
    environmentPreset: 'misty-shire',
    description:
      'An original rolling emerald hillside bathed in dawn fog with a circular oak doorway and warm traveler’s lantern.',
    cameraStops: [
      { label: 'Garden Gate', position: [0, 2.0, 8.0], target: [0, 1.2, 0] },
      { label: 'Lantern Path', position: [-3.8, 1.8, 3.6], target: [0, 1.1, 0] },
    ],
    hotspots: [
      {
        id: 'lotr-hs-ring-lantern',
        position: [0.5, 1.2, 0.8],
        title: 'Wayfarer’s Brass Lantern',
        lore: 'Warm oil flame illuminating maps of the Brandywine and Misty Mountains.',
        triviaId: 'lotr-triv-1',
      },
      {
        id: 'lotr-hs-elven-phial',
        position: [-2.1, 1.1, 0.3],
        title: 'Starlight Glass Phial',
        lore: 'Captured Eärendil starlight glowing brighter whenever shadows deepen.',
        secretId: 'secret-starlight-phial',
      },
      {
        id: 'lotr-hs-red-book',
        position: [2.2, 1.0, -0.5],
        title: 'Red-Bound Chronicle',
        lore: 'Handwritten memoir titled "There and Back Again" resting on an oak bench.',
      },
    ],
    trivia: [
      {
        id: 'lotr-triv-1',
        question: 'Which dwarf-forged mail shirt protected Frodo from a cave-troll spear in Moria?',
        options: ['Mithril coat', 'Gondorian plate', 'Dwarven bronze', 'Elven leather'],
        answer: 'Mithril coat',
        explanation: 'Bilbo gifted Frodo a light-as-feather Mithril shirt worth more than the Shire.',
      },
    ],
  },
];
