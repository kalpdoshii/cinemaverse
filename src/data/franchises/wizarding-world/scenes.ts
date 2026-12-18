import type { Scene } from '@/data/schema';

export const wizardingScenes: Scene[] = [
  {
    slug: 'candlelit-great-hall',
    franchise: 'wizarding-world',
    title: 'Candle-Lit Enchanted Hall',
    mood: 'Suspended golden flames, vaulted star-ceiling, stone archways',
    environmentPreset: 'candle-hall',
    description:
      'An original vaulted banquet hall lit by drifting embers and warm amber chandeliers beneath a nocturnal sky ceiling.',
    cameraStops: [
      { label: 'Center Aisle', position: [0, 2.2, 8.8], target: [0, 2.0, -2] },
      { label: 'High Dais', position: [4.2, 2.6, 2.4], target: [0, 1.6, -2.5] },
    ],
    hotspots: [
      {
        id: 'ww-hs-candles',
        position: [0, 3.2, -1.0],
        title: 'Suspended Flame Canopy',
        lore: 'Dozens of self-hovering tapers drifting slowly in thermal currents beneath an illusion of night sky.',
        triviaId: 'ww-triv-1',
      },
      {
        id: 'ww-hs-hourglass',
        position: [-2.8, 1.5, -2.0],
        title: 'Crimson House Hourglass',
        lore: 'Ruby sands shifting subtly whenever acts of courage or scholarship are recorded.',
        secretId: 'secret-room-of-requirement',
      },
      {
        id: 'ww-hs-owl-lectern',
        position: [2.4, 1.3, -1.8],
        title: 'Brass Winged Lectern',
        lore: 'Ancient carved brass podium echoing announcements across the stone chamber.',
      },
    ],
    trivia: [
      {
        id: 'ww-triv-1',
        question: 'What core is shared by both Harry Potter’s wand and Voldemort’s original wand?',
        options: ['Phoenix tail feather', 'Dragon heartstring', 'Unicorn hair', 'Thestral tail hair'],
        answer: 'Phoenix tail feather',
        explanation: 'Both wands contained twin feathers given by Fawkes the phoenix.',
      },
    ],
  },
];
