import type { Scene } from '@/data/schema';

export const sherlockScenes: Scene[] = [
  {
    slug: 'baker-street-study',
    franchise: 'sherlock-holmes',
    title: 'Victorian Detective’s Study',
    mood: 'Amber gaslight, mahogany bookshelves, violet Mind Palace haze',
    environmentPreset: 'victorian-study',
    description:
      'An original gas-lit Baker Street study filled with chemical flasks, a violin stand, and pinned London map strings.',
    cameraStops: [
      { label: 'Study Hearth', position: [0, 2.1, 7.6], target: [0, 1.3, 0] },
      { label: 'Evidence Desk', position: [3.6, 1.9, 2.8], target: [0, 1.1, -0.5] },
    ],
    hotspots: [
      {
        id: 'sh-hs-violin',
        position: [-2.0, 1.3, 0.4],
        title: 'Stradivarius Resonance Case',
        lore: 'Played late into the night while untangling discordant forensic timelines.',
        triviaId: 'sh-triv-1',
      },
      {
        id: 'sh-hs-cipher',
        position: [0.3, 1.2, -0.8],
        title: 'Pinned London Cipher Map',
        lore: 'Red silk threads connecting cipher glyphs across the Thames embankments.',
        secretId: 'secret-mind-palace-key',
      },
      {
        id: 'sh-hs-microscope',
        position: [2.2, 1.1, 0.6],
        title: 'Brass Forensic Microscope',
        lore: 'Used to catalog forty-two distinct varieties of London street ash.',
      },
    ],
    trivia: [
      {
        id: 'sh-triv-1',
        question: 'What memory-palace technique does Sherlock use to store and cross-reference clues mentally?',
        options: ['Mind Palace (Method of Loci)', 'Rote index cards', 'Hypnotic regression', 'Morse dictation'],
        answer: 'Mind Palace (Method of Loci)',
        explanation: 'The Method of Loci maps memories onto imagined architectural rooms.',
      },
    ],
  },
];
