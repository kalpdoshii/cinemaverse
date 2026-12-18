import type { Character } from '@/data/schema';

export const lotrCharacters: Character[] = [
  {
    slug: 'frodo-baggins',
    franchise: 'lotr',
    name: 'Frodo Baggins',
    aliases: ['Ring-bearer', 'Elf-friend'],
    summary:
      'Gentle Shire scholar who volunteered to carry the One Ring across Middle-earth to Mount Doom.',
    affiliations: ['Fellowship of the Ring', 'The Shire'],
    abilityType: 'Endurance',
    era: 'War of the Ring',
    abilities: [
      { name: 'Intellect', rating: 4 },
      { name: 'Combat', rating: 2 },
      { name: 'Durability', rating: 5, note: 'Extraordinary spiritual resilience' },
      { name: 'Mystic', rating: 2, note: 'Phial of Galadriel & Sting' },
      { name: 'Leadership', rating: 3 },
      { name: 'Agility', rating: 4 },
    ],
    appearances: [{ title: 'The Nine Walkers of the Shire', kind: 'film', year: 2001 }],
    relationships: [
      { target: 'gandalf-grey', type: 'Mentor', note: 'Entrusted with the secret of the Shire heirloom' },
      { target: 'aragorn-elessar', type: 'Sworn Protector', note: 'Guided from Bree to Amon Hen' },
    ],
    evolution: [
      { period: 'Bag End Scholar', summary: 'Leaves the quiet hills of Hobbiton.', changes: ['Inherits Mithril & Sting'] },
      { period: 'Cracks of Doom', summary: 'Carries the Ring to Orodruin alongside Samwise.', changes: ['Sails to the Undying Lands'] },
    ],
  },
  {
    slug: 'gandalf-grey',
    franchise: 'lotr',
    name: 'Gandalf',
    aliases: ['Gandalf the Grey', 'Gandalf the White', 'Mithrandir'],
    summary:
      'Wandering Istari wizard who counsels kings, kindles courage, and returns reborn to turn the tide.',
    affiliations: ['Fellowship of the Ring', 'White Council'],
    abilityType: 'Arcane',
    era: 'Third Age',
    abilities: [
      { name: 'Intellect', rating: 5 },
      { name: 'Combat', rating: 4, note: 'Glamdring & staff' },
      { name: 'Durability', rating: 5 },
      { name: 'Mystic', rating: 5 },
      { name: 'Leadership', rating: 5 },
      { name: 'Agility', rating: 3 },
    ],
    appearances: [{ title: 'The Nine Walkers of the Shire', kind: 'film', year: 2001 }],
    relationships: [
      { target: 'frodo-baggins', type: 'Mentor', note: 'Counselor in times of shadow' },
      { target: 'aragorn-elessar', type: 'Counselor', note: 'Prepared Gondor’s defense' },
    ],
    evolution: [
      { period: 'Gandalf the Grey', summary: 'Holds the Bridge of Khazad-dûm against the Balrog.', changes: ['Falls into shadow'] },
      { period: 'Gandalf the White', summary: 'Sent back until his task is done.', changes: ['Rides Shadowfax to Minas Tirith'] },
    ],
  },
  {
    slug: 'aragorn-elessar',
    franchise: 'lotr',
    name: 'Aragorn',
    aliases: ['Strider', 'King Elessar'],
    summary:
      'Northern Ranger and rightful heir of Gondor who unites free peoples through humility and courage.',
    affiliations: ['Fellowship of the Ring', 'Dúnedain', 'Kingdom of Gondor'],
    abilityType: 'Martial',
    era: 'War of the Ring',
    abilities: [
      { name: 'Intellect', rating: 4 },
      { name: 'Combat', rating: 5, note: 'Andúril Flame of the West' },
      { name: 'Durability', rating: 4 },
      { name: 'Mystic', rating: 2, note: 'Hands of a healer' },
      { name: 'Leadership', rating: 5 },
      { name: 'Agility', rating: 4 },
    ],
    appearances: [{ title: 'The Nine Walkers of the Shire', kind: 'film', year: 2001 }],
    relationships: [
      { target: 'frodo-baggins', type: 'Sworn Protector', note: 'Declared his sword to Frodo at Rivendell' },
    ],
    evolution: [
      { period: 'Strider of Bree', summary: 'Conceals royal lineage in weathered cloak.', changes: ['Leads hobbits to Rivendell'] },
      { period: 'King Elessar', summary: 'Reforges Narsil and leads the Black Gate stand.', changes: ['Crowned in Minas Tirith'] },
    ],
  },
];
