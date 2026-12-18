import type { Character } from '@/data/schema';

export const wizardingCharacters: Character[] = [
  {
    slug: 'harry-potter',
    franchise: 'wizarding-world',
    name: 'Harry Potter',
    aliases: ['The Boy Who Lived', 'Seeker'],
    summary:
      'Orphan raised in Surrey who discovered a hidden magical heritage and united Hogwarts against dark tyranny.',
    affiliations: ['Gryffindor', 'Dumbledore’s Army', 'Order of the Phoenix'],
    abilityType: 'Arcane',
    era: 'Hogwarts Years',
    abilities: [
      { name: 'Intellect', rating: 3 },
      { name: 'Combat', rating: 4, note: 'Defensive dueling & Expecto Patronum' },
      { name: 'Durability', rating: 4 },
      { name: 'Mystic', rating: 4 },
      { name: 'Leadership', rating: 5 },
      { name: 'Agility', rating: 5, note: 'Prodigy broomstick Seeker' },
    ],
    appearances: [
      { title: 'The Boy in the Cupboard & The Stone', kind: 'film', year: 2001 },
      { title: 'Hallows of the Elder Wand', kind: 'film', year: 2011 },
    ],
    relationships: [
      { target: 'hermione-granger', type: 'Trusted Confidante', note: 'Co-founder of Dumbledore’s Army' },
      { target: 'albus-dumbledore', type: 'Mentor', note: 'Guided through memory dives and Horcrux truths' },
    ],
    evolution: [
      { period: 'First Year (1991)', summary: 'Steps onto Platform 9¾ for the first time.', changes: ['Acquires holly-and-phoenix wand'] },
      { period: 'Battle of Hogwarts (1998)', summary: 'Confronts mortality in the Forbidden Forest and breaks the Elder Wand’s dark claim.', changes: ['Unites all three Hallows briefly'] },
    ],
  },
  {
    slug: 'hermione-granger',
    franchise: 'wizarding-world',
    name: 'Hermione Granger',
    aliases: ['Brightest Witch of Her Age', 'Minister for Magic'],
    summary:
      'Brilliant scholar and strategist whose encyclopedic preparation repeatedly saves the trio.',
    affiliations: ['Gryffindor', 'Dumbledore’s Army', 'Ministry of Magic'],
    abilityType: 'Arcane',
    era: 'Hogwarts Years',
    abilities: [
      { name: 'Intellect', rating: 5 },
      { name: 'Combat', rating: 4 },
      { name: 'Durability', rating: 3 },
      { name: 'Mystic', rating: 5, note: 'Time-Turner & non-verbal charms' },
      { name: 'Leadership', rating: 4 },
      { name: 'Agility', rating: 3 },
    ],
    appearances: [
      { title: 'The Boy in the Cupboard & The Stone', kind: 'film', year: 2001 },
      { title: 'Prisoner of the Time-Turner', kind: 'film', year: 2004 },
    ],
    relationships: [
      { target: 'harry-potter', type: 'Best Friend', note: 'Strategic anchor throughout the Horcrux hunt' },
    ],
    evolution: [
      { period: 'Library Prodigy', summary: 'Solves potion riddles and Basilisk mysteries.', changes: ['Masters Time-Turner'] },
      { period: 'Dumbledore’s Army Organizer', summary: 'Devises enchanted Galleon comms.', changes: ['Leads defensive instruction'] },
    ],
  },
  {
    slug: 'albus-dumbledore',
    franchise: 'wizarding-world',
    name: 'Albus Dumbledore',
    aliases: ['Headmaster', 'Grand Sorcerer'],
    summary:
      'Venerated Headmaster of Hogwarts whose intricate long-term strategy dismantles Voldemort’s immortality.',
    affiliations: ['Order of the Phoenix', 'Hogwarts'],
    abilityType: 'Arcane',
    era: 'Wizarding Wars',
    abilities: [
      { name: 'Intellect', rating: 5 },
      { name: 'Combat', rating: 5 },
      { name: 'Durability', rating: 3 },
      { name: 'Mystic', rating: 5 },
      { name: 'Leadership', rating: 5 },
      { name: 'Agility', rating: 3 },
    ],
    appearances: [
      { title: 'The Boy in the Cupboard & The Stone', kind: 'film', year: 2001 },
      { title: 'Half-Blood Memories', kind: 'film', year: 2009 },
    ],
    relationships: [
      { target: 'harry-potter', type: 'Mentor', note: 'Bequeathed Deluminator clues and Pensieve memories' },
    ],
    evolution: [
      { period: 'Transfiguration Professor', summary: 'Defends magical institutions across decades.', changes: ['Claims Elder Wand in 1945'] },
      { period: 'Final Strategy (1997)', summary: 'Plans beyond his own lifespan.', changes: ['Entrusts Sword of Gryffindor'] },
    ],
  },
];
