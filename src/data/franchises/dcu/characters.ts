import type { Character } from '@/data/schema';

export const dcuCharacters: Character[] = [
  {
    slug: 'clark-kent',
    franchise: 'dcu',
    name: 'Clark Kent',
    aliases: ['Superman', 'Kal-El', 'Man of Tomorrow'],
    summary:
      'Last survivor of Krypton raised in Smallville, drawing extraordinary solar strength while choosing compassion for humanity.',
    affiliations: ['Justice League', 'Daily Planet', 'House of El'],
    abilityType: 'Cosmic',
    era: 'Modern Pantheon',
    abilities: [
      { name: 'Intellect', rating: 4 },
      { name: 'Combat', rating: 4 },
      { name: 'Durability', rating: 5, note: 'Yellow-sun cellular invulnerability' },
      { name: 'Mystic', rating: 0 },
      { name: 'Leadership', rating: 5 },
      { name: 'Agility', rating: 5, note: 'Orbital flight velocity' },
    ],
    appearances: [
      { title: 'Son of Krypton: Dawn', kind: 'film', year: 2013 },
      { title: 'League of Dawn', kind: 'film', year: 2017 },
    ],
    relationships: [
      { target: 'bruce-wayne', type: 'Ally / Counterpart', note: 'Daylight idealist paired with midnight strategist' },
      { target: 'diana-prince', type: 'Comrade', note: 'Fellow pillar of the Justice League' },
    ],
    evolution: [
      {
        period: 'Smallville Wanderer',
        summary: 'Hides emerging abilities while searching for his Kryptonian lineage.',
        changes: ['Discovers scout ship', 'Takes first flight'],
      },
      {
        period: 'Metropolis Protector',
        summary: 'Publicly embraces the House of El crest as a beacon of hope.',
        changes: ['Joins Daily Planet', 'Confronts General Zod'],
      },
    ],
  },
  {
    slug: 'bruce-wayne',
    franchise: 'dcu',
    name: 'Bruce Wayne',
    aliases: ['Batman', 'The Dark Knight', 'World’s Greatest Detective'],
    summary:
      'Billionaire tactician and forensic detective channeling personal loss into nocturnal deterrence across Gotham.',
    affiliations: ['Justice League', 'Wayne Enterprises', 'Bat-Family'],
    abilityType: 'Tech',
    era: 'Modern Pantheon',
    abilities: [
      { name: 'Intellect', rating: 5, note: 'Forensic deduction & contingency planning' },
      { name: 'Combat', rating: 5 },
      { name: 'Durability', rating: 3, note: 'Kevlar-titanium composite cowl' },
      { name: 'Mystic', rating: 0 },
      { name: 'Leadership', rating: 5 },
      { name: 'Agility', rating: 4 },
    ],
    appearances: [
      { title: 'Shadow Over Gotham', kind: 'film', year: 2016 },
      { title: 'League of Dawn', kind: 'film', year: 2017 },
    ],
    relationships: [
      { target: 'clark-kent', type: 'Ally / Counterpart', note: 'Built contingencies before forging enduring respect' },
      { target: 'diana-prince', type: 'Co-Founder', note: 'Assembled meta-human dossier together' },
    ],
    evolution: [
      {
        period: 'Gotham Legend',
        summary: 'Twenty years of solo vigilance beneath storm-lit gargoyles.',
        changes: ['Hardened tactical armor'],
      },
      {
        period: 'League Architect',
        summary: 'Opens his solitary mission to unite an extraordinary coalition.',
        changes: ['Builds orbital Watchtower blueprint'],
      },
    ],
  },
  {
    slug: 'diana-prince',
    franchise: 'dcu',
    name: 'Diana Prince',
    aliases: ['Wonder Woman', 'Princess of Themyscira'],
    summary:
      'Immortal Amazon warrior and antiquities curator bridging ancient myth and modern global diplomacy.',
    affiliations: ['Justice League', 'Amazons of Themyscira'],
    abilityType: 'Mystic',
    era: 'Mythic & Modern',
    abilities: [
      { name: 'Intellect', rating: 4 },
      { name: 'Combat', rating: 5, note: 'Centuries of Amazonian martial mastery' },
      { name: 'Durability', rating: 5 },
      { name: 'Mystic', rating: 4, note: 'Lasso of Hestia & divine gauntlets' },
      { name: 'Leadership', rating: 5 },
      { name: 'Agility', rating: 5 },
    ],
    appearances: [
      { title: 'Themyscira Envoy', kind: 'film', year: 2017 },
      { title: 'League of Dawn', kind: 'film', year: 2017 },
    ],
    relationships: [
      { target: 'bruce-wayne', type: 'Co-Founder', note: 'Partnered to locate metahuman allies' },
      { target: 'clark-kent', type: 'Comrade', note: 'Shared cosmic battlefield burden' },
    ],
    evolution: [
      {
        period: 'No Man’s Land (1918)',
        summary: 'Steps beyond Paradise Island to confront human warfare.',
        changes: ['Wields Lasso of Truth openly'],
      },
      {
        period: 'Louvre Curator & Hero',
        summary: 'Preserves lost artifacts while guarding humanity.',
        changes: ['Steps back into public heroism'],
      },
    ],
  },
];
