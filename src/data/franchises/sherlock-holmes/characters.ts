import type { Character } from '@/data/schema';

export const sherlockCharacters: Character[] = [
  {
    slug: 'sherlock-holmes',
    franchise: 'sherlock-holmes',
    name: 'Sherlock Holmes',
    aliases: ['Consulting Detective', '221B Resident'],
    summary:
      'Peerless deductive mind capable of reconstructing entire lives from mud splatters, watch scratches, and micro-expressions.',
    affiliations: ['221B Baker Street', 'Scotland Yard (Unofficial)'],
    abilityType: 'Intellect',
    era: 'London Investigations',
    abilities: [
      { name: 'Intellect', rating: 5, note: 'Mind Palace archival recall' },
      { name: 'Combat', rating: 4, note: 'Baritsu & fencing' },
      { name: 'Durability', rating: 3 },
      { name: 'Mystic', rating: 0 },
      { name: 'Leadership', rating: 3 },
      { name: 'Agility', rating: 4 },
    ],
    appearances: [{ title: '221B: Study in Deduction', kind: 'tv', year: 2010 }],
    relationships: [
      { target: 'john-watson', type: 'Partner & Chronicler', note: 'Indispensable moral & medical ally' },
      { target: 'james-moriarty', type: 'Intellectual Nemesis', note: 'Mastermind behind London’s criminal web' },
    ],
    evolution: [
      { period: 'Detached Analyst', summary: 'Views cases purely as intellectual puzzles.', changes: ['Shares flat at 221B'] },
      { period: 'Loyal Protector', summary: 'Risks reputation and life to shield friends from Moriarty’s network.', changes: ['Broadens empathy'] },
    ],
  },
  {
    slug: 'john-watson',
    franchise: 'sherlock-holmes',
    name: 'John Watson',
    aliases: ['Dr. Watson', 'The Blogger'],
    summary:
      'Veteran army surgeon whose steadiness, marksmanship, and humanity ground Sherlock’s restless brilliance.',
    affiliations: ['221B Baker Street', 'Royal Army Medical Corps'],
    abilityType: 'Tactical',
    era: 'London Investigations',
    abilities: [
      { name: 'Intellect', rating: 4 },
      { name: 'Combat', rating: 4, note: 'Service pistol precision' },
      { name: 'Durability', rating: 4 },
      { name: 'Mystic', rating: 0 },
      { name: 'Leadership', rating: 4 },
      { name: 'Agility', rating: 3 },
    ],
    appearances: [{ title: '221B: Study in Deduction', kind: 'tv', year: 2010 }],
    relationships: [
      { target: 'sherlock-holmes', type: 'Partner & Best Friend', note: 'Stood fast through Reichenbach and beyond' },
    ],
    evolution: [
      { period: 'Returning Veteran', summary: 'Finds renewed purpose solving mysteries across London.', changes: ['Records case chronicles'] },
      { period: 'Field Partner', summary: 'Reads crime scenes through clinical insight.', changes: ['Defends 221B allies'] },
    ],
  },
  {
    slug: 'james-moriarty',
    franchise: 'sherlock-holmes',
    name: 'James Moriarty',
    aliases: ['Consulting Criminal', 'Napoleon of Crime'],
    summary:
      'Brilliant, theatrical strategist who orchestrates intricate crimes from the shadows purely to test Holmes.',
    affiliations: ['Criminal Network'],
    abilityType: 'Intellect',
    era: 'London Investigations',
    abilities: [
      { name: 'Intellect', rating: 5 },
      { name: 'Combat', rating: 2 },
      { name: 'Durability', rating: 2 },
      { name: 'Mystic', rating: 0 },
      { name: 'Leadership', rating: 5 },
      { name: 'Agility', rating: 3 },
    ],
    appearances: [{ title: '221B: Study in Deduction', kind: 'tv', year: 2010 }],
    relationships: [
      { target: 'sherlock-holmes', type: 'Nemesis', note: 'Locked in a fatal battle of wits at Reichenbach' },
    ],
    evolution: [
      { period: 'Shadow Broker', summary: 'Connects unrelated criminals via coded clues.', changes: ['Targets Baker Street'] },
      { period: 'Final Problem', summary: 'Stages a rooftop endgame in London.', changes: ['Triggers Holmes’ disappearance'] },
    ],
  },
];
