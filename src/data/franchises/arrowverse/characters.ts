import type { Character } from '@/data/schema';

export const arrowverseCharacters: Character[] = [
  {
    slug: 'oliver-queen',
    franchise: 'arrowverse',
    name: 'Oliver Queen',
    aliases: ['Green Arrow', 'The Hood', 'Spectre'],
    summary:
      'Stranded for five years on Lian Yu, returned to Starling City to dismantle corruption and ultimately ignite a reborn multiverse.',
    affiliations: ['Team Arrow', 'League of Assassins (former)', 'Paragons'],
    abilityType: 'Tactical',
    era: 'Earth-1 / Crisis',
    abilities: [
      { name: 'Intellect', rating: 4 },
      { name: 'Combat', rating: 5, note: 'Trick-arrow marksmanship & close-quarters mastery' },
      { name: 'Durability', rating: 3 },
      { name: 'Mystic', rating: 3, note: 'Spectre cosmic rebirth' },
      { name: 'Leadership', rating: 5 },
      { name: 'Agility', rating: 4 },
    ],
    appearances: [
      { title: 'Emerald Vigilante: Starling Chronicles', kind: 'tv', year: 2012 },
      { title: 'Crisis on Infinite Earths', kind: 'tv', year: 2019 },
    ],
    relationships: [
      { target: 'barry-allen', type: 'Mentor / Brother-in-Arms', note: 'Taught discipline to Central City’s speedster' },
      { target: 'kara-danvers', type: 'Multiverse Ally', note: 'Stood side by side during alien & anti-matter crises' },
    ],
    evolution: [
      { period: 'The Hood (2012)', summary: 'Relentless list-driven vigilante.', changes: ['Operates beneath Verdant'] },
      { period: 'Mayor & Green Arrow', summary: 'Protects Star City both in daylight office and at night.', changes: ['Refuses lethal force'] },
      { period: 'The Spectre (2019)', summary: 'Sacrifices himself to spark Earth-Prime.', changes: ['Reshapes multiverse'] },
    ],
  },
  {
    slug: 'barry-allen',
    franchise: 'arrowverse',
    name: 'Barry Allen',
    aliases: ['The Flash', 'Scarlet Speedster', 'Paragon of Love'],
    summary:
      'Crime-scene investigator infused with Speed Force lightning who guards Central City and traverses parallel Earths.',
    affiliations: ['Team Flash', 'CCPD', 'Justice League (Earth-Prime)'],
    abilityType: 'SpeedForce',
    era: 'Earth-1 / Crisis',
    abilities: [
      { name: 'Intellect', rating: 4, note: 'Forensic physics & chemistry' },
      { name: 'Combat', rating: 3 },
      { name: 'Durability', rating: 3 },
      { name: 'Mystic', rating: 2, note: 'Speed Force resonance' },
      { name: 'Leadership', rating: 4 },
      { name: 'Agility', rating: 5, note: 'Mach-plus dimensional running' },
    ],
    appearances: [
      { title: 'Crimson Velocity: Central City', kind: 'tv', year: 2014 },
      { title: 'Crisis on Infinite Earths', kind: 'tv', year: 2019 },
    ],
    relationships: [
      { target: 'oliver-queen', type: 'Protégé / Friend', note: 'Shared annual crossover alliances' },
      { target: 'kara-danvers', type: 'Multiverse Friend', note: 'First hero encountered on Earth-38' },
    ],
    evolution: [
      { period: 'Particle Accelerator Night', summary: 'Awakens from nine-month coma with hyper-metabolism.', changes: ['Forms STAR Labs team'] },
      { period: 'Flashpoint Lesson', summary: 'Learns the cost of altering timeline threads.', changes: ['Accepts fixed history'] },
    ],
  },
  {
    slug: 'kara-danvers',
    franchise: 'arrowverse',
    name: 'Kara Danvers',
    aliases: ['Supergirl', 'Paragon of Hope'],
    summary:
      'Kryptonian protector of National City whose empathy and soaring strength inspire Earth-38 and Earth-Prime alike.',
    affiliations: ['DEO', 'CatCo Worldwide Media', 'Paragons'],
    abilityType: 'Cosmic',
    era: 'Earth-38 / Earth-Prime',
    abilities: [
      { name: 'Intellect', rating: 4 },
      { name: 'Combat', rating: 4 },
      { name: 'Durability', rating: 5 },
      { name: 'Mystic', rating: 0 },
      { name: 'Leadership', rating: 5 },
      { name: 'Agility', rating: 5 },
    ],
    appearances: [
      { title: 'Guardian of National City', kind: 'tv', year: 2015 },
      { title: 'Crisis on Infinite Earths', kind: 'tv', year: 2019 },
    ],
    relationships: [
      { target: 'barry-allen', type: 'Multiverse Friend', note: 'Bridged Earth-1 and Earth-38' },
      { target: 'oliver-queen', type: 'Multiverse Ally', note: 'Fought side by side at Earth-X and Crisis' },
    ],
    evolution: [
      { period: 'Earth-38 Debut', summary: 'Steps into the sky to save Flight 237.', changes: ['Joins DEO operations'] },
      { period: 'Earth-Prime Reporter', summary: 'Pulitzer-winning journalist living openly without a secret mask.', changes: ['Merges into Earth-Prime'] },
    ],
  },
];
