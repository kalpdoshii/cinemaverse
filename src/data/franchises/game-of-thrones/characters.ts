import type { Character } from '@/data/schema';

export const gotCharacters: Character[] = [
  {
    slug: 'jon-snow',
    franchise: 'game-of-thrones',
    name: 'Jon Snow',
    aliases: ['King in the North', 'Lord Commander'],
    summary:
      'Raised at Winterfell and forged at Castle Black, uniting fractured realms against the Long Night.',
    affiliations: ['House Stark', 'Night’s Watch'],
    abilityType: 'Martial',
    era: 'War of the Five Kings',
    abilities: [
      { name: 'Intellect', rating: 3 },
      { name: 'Combat', rating: 5, note: 'Valyrian steel swordsmanship' },
      { name: 'Durability', rating: 4 },
      { name: 'Mystic', rating: 2, note: 'Targaryen lineage & warg kin' },
      { name: 'Leadership', rating: 5 },
      { name: 'Agility', rating: 4 },
    ],
    appearances: [{ title: 'Crown of Winter & Flame', kind: 'tv', year: 2011 }],
    relationships: [
      { target: 'arya-stark', type: 'Sibling / Confidant', note: 'Gifted Needle before departing for the Wall' },
      { target: 'daenerys-targaryen', type: 'Ally / Rival Claimant', note: 'Forged alliance for the Defense of Winterfell' },
    ],
    evolution: [
      { period: 'Steward at Castle Black', summary: 'Learns diplomacy beyond the Wall.', changes: ['Earns Longclaw'] },
      { period: 'King in the North', summary: 'Rallies northern houses before the Long Night.', changes: ['Unites Watch and Free Folk'] },
    ],
  },
  {
    slug: 'daenerys-targaryen',
    franchise: 'game-of-thrones',
    name: 'Daenerys Targaryen',
    aliases: ['Mother of Dragons', 'Breaker of Chains'],
    summary:
      'Exiled Targaryen heir who hatches three stone dragon eggs and liberates cities across Slaver’s Bay.',
    affiliations: ['House Targaryen'],
    abilityType: 'Elemental',
    era: 'War of the Five Kings',
    abilities: [
      { name: 'Intellect', rating: 4 },
      { name: 'Combat', rating: 2 },
      { name: 'Durability', rating: 4, note: 'Fire resistance' },
      { name: 'Mystic', rating: 4, note: 'Dragon bond' },
      { name: 'Leadership', rating: 5 },
      { name: 'Agility', rating: 3 },
    ],
    appearances: [{ title: 'Crown of Winter & Flame', kind: 'tv', year: 2011 }],
    relationships: [
      { target: 'jon-snow', type: 'Ally / Rival Claimant', note: 'Fought side by side above frozen Winterfell' },
    ],
    evolution: [
      { period: 'Pyre Rebirth', summary: 'Emerges unburned with three newborn dragons.', changes: ['Reclaims Targaryen banner'] },
      { period: 'Dragonstone Landing', summary: 'Crosses the Narrow Sea with allied fleets.', changes: ['Aids the North'] },
    ],
  },
  {
    slug: 'arya-stark',
    franchise: 'game-of-thrones',
    name: 'Arya Stark',
    aliases: ['No One', 'Hero of Winterfell'],
    summary:
      'Fierce Stark daughter trained in Braavos who returns home to strike the decisive blow of the Long Night.',
    affiliations: ['House Stark', 'Faceless Men (former)'],
    abilityType: 'Stealth',
    era: 'War of the Five Kings',
    abilities: [
      { name: 'Intellect', rating: 4 },
      { name: 'Combat', rating: 5 },
      { name: 'Durability', rating: 3 },
      { name: 'Mystic', rating: 2 },
      { name: 'Leadership', rating: 2 },
      { name: 'Agility', rating: 5 },
    ],
    appearances: [{ title: 'Crown of Winter & Flame', kind: 'tv', year: 2011 }],
    relationships: [
      { target: 'jon-snow', type: 'Sibling', note: 'Never forgot Jon’s farewell advice' },
    ],
    evolution: [
      { period: 'Needle Apprentice', summary: 'Trains in Water Dancing under Syrio Forel.', changes: ['Learns agility over brute force'] },
      { period: 'Voyager West', summary: 'Sails beyond charted Westerosi seas.', changes: ['Charting unknown horizons'] },
    ],
  },
];
