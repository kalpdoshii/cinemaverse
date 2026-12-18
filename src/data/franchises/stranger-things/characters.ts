import type { Character } from '@/data/schema';

export const strangerThingsCharacters: Character[] = [
  {
    slug: 'eleven-hopper',
    franchise: 'stranger-things',
    name: 'Eleven',
    aliases: ['El', 'Jane Hopper', '011'],
    summary:
      'Psychokinetic subject who tore open and sealed dimensional gates while discovering friendship in Hawkins.',
    affiliations: ['Hawkins Party', 'Hopper Household'],
    abilityType: 'Psionic',
    era: 'Hawkins 1983–1986',
    abilities: [
      { name: 'Intellect', rating: 3 },
      { name: 'Combat', rating: 4, note: 'Telekinetic force projection' },
      { name: 'Durability', rating: 3 },
      { name: 'Mystic', rating: 5, note: 'Remote sensory void & gate sealing' },
      { name: 'Leadership', rating: 3 },
      { name: 'Agility', rating: 3 },
    ],
    appearances: [
      { title: 'Hawkins Signal: 1983', kind: 'tv', year: 2016 },
      { title: 'Starcourt Breach', kind: 'tv', year: 2019 },
    ],
    relationships: [
      { target: 'mike-wheeler', type: 'Partner / Anchor', note: 'Guided her first steps outside Hawkins Lab' },
      { target: 'jim-hopper', type: 'Adoptive Father', note: 'Protected her in the forest cabin' },
    ],
    evolution: [
      { period: 'Lab Escapee (1983)', summary: 'Speaks few words; rescues Will from the Void.', changes: ['Banishes the Demogorgon'] },
      { period: 'Nina Project Revival (1986)', summary: 'Reclaims memories and psychic strength to confront Vecna.', changes: ['Confronts Creel House psyche'] },
    ],
  },
  {
    slug: 'mike-wheeler',
    franchise: 'stranger-things',
    name: 'Mike Wheeler',
    aliases: ['Dungeon Master', 'Paladin'],
    summary:
      'Loyal strategist of the Hawkins Party whose basement tabletop campaigns mirror real-world monsters.',
    affiliations: ['Hawkins Party', 'Hellfire Club'],
    abilityType: 'Tactical',
    era: 'Hawkins 1983–1986',
    abilities: [
      { name: 'Intellect', rating: 4 },
      { name: 'Combat', rating: 2 },
      { name: 'Durability', rating: 2 },
      { name: 'Mystic', rating: 0 },
      { name: 'Leadership', rating: 5 },
      { name: 'Agility', rating: 3 },
    ],
    appearances: [{ title: 'Hawkins Signal: 1983', kind: 'tv', year: 2016 }],
    relationships: [
      { target: 'eleven-hopper', type: 'Partner / Anchor', note: 'Refused to stop calling on Channel 353' },
    ],
    evolution: [
      { period: 'Basement Paladin (1983)', summary: 'Organizes search maps and walkie frequencies.', changes: ['Shelters Eleven'] },
      { period: 'Cross-Country Rescue (1986)', summary: 'Follows coordinates across Nevada.', changes: ['Helps locate Nina facility'] },
    ],
  },
  {
    slug: 'jim-hopper',
    franchise: 'stranger-things',
    name: 'Jim Hopper',
    aliases: ['Chief Hopper'],
    summary:
      'Gruff Hawkins police chief who uncovers clandestine government labs and becomes Eleven’s fierce protector.',
    affiliations: ['Hawkins PD'],
    abilityType: 'Tactical',
    era: 'Hawkins 1983–1986',
    abilities: [
      { name: 'Intellect', rating: 4 },
      { name: 'Combat', rating: 5 },
      { name: 'Durability', rating: 4 },
      { name: 'Mystic', rating: 0 },
      { name: 'Leadership', rating: 4 },
      { name: 'Agility', rating: 3 },
    ],
    appearances: [{ title: 'Hawkins Signal: 1983', kind: 'tv', year: 2016 }],
    relationships: [
      { target: 'eleven-hopper', type: 'Adoptive Father', note: 'Built a safe cabin with tripwire signals' },
    ],
    evolution: [
      { period: 'Small-Town Chief', summary: 'Breaks into Hawkins Lab after Will’s disappearance.', changes: ['Uncovers the Mother Gate'] },
      { period: 'Kamchatka Survivor', summary: 'Escapes an overseas prison and wields a blade against a Demogorgon.', changes: ['Returns to Hawkins'] },
    ],
  },
];
