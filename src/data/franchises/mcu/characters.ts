import type { Character } from '@/data/schema';

export const mcuCharacters: Character[] = [
  {
    slug: 'tony-stark',
    franchise: 'mcu',
    name: 'Tony Stark',
    aliases: ['Iron Man', 'Merchant of Innovation', 'Shellhead'],
    summary:
      'Genius systems architect who transformed a desperate survival suit into a planetary defense legacy across earthbound and cosmic conflicts.',
    affiliations: ['Avengers', 'Stark Industries', 'Illuminati'],
    abilityType: 'Tech',
    era: 'Infinity Saga',
    abilities: [
      { name: 'Intellect', rating: 5, note: 'Inverted Mobius time-GPS mechanics' },
      { name: 'Combat', rating: 4, note: 'Adaptive nanotech weaponry' },
      { name: 'Durability', rating: 4, note: 'Mark LXXXV energy shielding' },
      { name: 'Mystic', rating: 0 },
      { name: 'Leadership', rating: 4 },
      { name: 'Agility', rating: 4, note: 'Supersonic flight propulsion' },
    ],
    appearances: [
      { title: 'Iron Vanguard: Prototype One', kind: 'film', year: 2008 },
      { title: 'Assembly of Six', kind: 'film', year: 2012 },
      { title: 'Chronicle of the Infinity Rift', kind: 'film', year: 2019 },
    ],
    relationships: [
      { target: 'steve-rogers', type: 'Co-Leader / Foil', note: 'Ideological clash over oversight, reconciled before the Time Heist' },
      { target: 'stephen-strange', type: 'Strategic Ally', note: 'Entrusted with the single winning timeline possibility' },
      { target: 'peter-parker', type: 'Mentor', note: 'Designed suit telemetry and guided early heroics' },
    ],
    evolution: [
      {
        period: 'Mark I–III (2008)',
        summary: 'Self-reliant industrialist forging an arc-powered armor from scrap.',
        changes: ['Publicly discloses armored identity', 'Halts weapons manufacturing'],
      },
      {
        period: 'Sokovia & Civil Rift (2015–2016)',
        summary: 'Haunted by cosmic foresight, champions global accountability.',
        changes: ['Backs institutional oversight', 'Divided from core Avengers'],
      },
      {
        period: 'Nanotech Endgame (2023)',
        summary: 'Family anchor who solves quantum navigation and makes the final sacrifice.',
        changes: ['Solves temporal GPS', 'Wields all six singularities'],
      },
    ],
  },
  {
    slug: 'steve-rogers',
    franchise: 'mcu',
    name: 'Steve Rogers',
    aliases: ['Captain America', 'Sentinel of Liberty', 'Nomad'],
    summary:
      'A 1940s volunteer enhanced to peak human potential whose unwavering moral compass anchors fractured coalitions across eras.',
    affiliations: ['Avengers', 'Howling Commandos', 'SHIELD'],
    abilityType: 'Enhanced',
    era: 'Infinity Saga',
    abilities: [
      { name: 'Intellect', rating: 3, note: 'Master tactical field commander' },
      { name: 'Combat', rating: 5, note: 'Vibranium shield ricochet mastery' },
      { name: 'Durability', rating: 4, note: 'Super-soldier endurance' },
      { name: 'Mystic', rating: 1, note: 'Deemed worthy of Mjolnir' },
      { name: 'Leadership', rating: 5 },
      { name: 'Agility', rating: 4 },
    ],
    appearances: [
      { title: 'The First Sentinel', kind: 'film', year: 2011 },
      { title: 'Assembly of Six', kind: 'film', year: 2012 },
      { title: 'Chronicle of the Infinity Rift', kind: 'film', year: 2019 },
    ],
    relationships: [
      { target: 'tony-stark', type: 'Co-Leader / Foil', note: 'Trust forged in combat and tested by memory' },
      { target: 'wanda-maximoff', type: 'Protector', note: 'Mentored her transition into field operations' },
    ],
    evolution: [
      {
        period: 'Brooklyn & Wartime Front (1943)',
        summary: 'Transformed recruit leading behind-enemy-lines raids.',
        changes: ['Acquires vibranium disc', 'Frozen in Arctic ice'],
      },
      {
        period: 'Nomad Underground (2016–2018)',
        summary: 'Operates off-grid after rejecting unilateral accords.',
        changes: ['Relinquishes original shield', 'Protects allies in Wakanda'],
      },
      {
        period: 'Returned Elder (2023)',
        summary: 'Restores displaced stones across time and chooses a quiet life.',
        changes: ['Passes shield mantle forward'],
      },
    ],
  },
  {
    slug: 'stephen-strange',
    franchise: 'mcu',
    name: 'Stephen Strange',
    aliases: ['Doctor Strange', 'Master of the Mystic Arts'],
    summary:
      'Former neurosurgeon turned guardian of dimensional sanctums, wielding eldritch geometry and temporal foresight.',
    affiliations: ['Masters of the Mystic Arts', 'Avengers', 'Illuminati'],
    abilityType: 'Mystic',
    era: 'Multiverse Saga',
    abilities: [
      { name: 'Intellect', rating: 5 },
      { name: 'Combat', rating: 3 },
      { name: 'Durability', rating: 3, note: 'Cloak of Levitation evasion' },
      { name: 'Mystic', rating: 5, note: 'Mirror Dimension & Sling Ring portals' },
      { name: 'Leadership', rating: 4 },
      { name: 'Agility', rating: 4 },
    ],
    appearances: [
      { title: 'Sanctum of Kamar-Taj', kind: 'film', year: 2016 },
      { title: 'Chronicle of the Infinity Rift', kind: 'film', year: 2019 },
      { title: 'Multiverse Convergence', kind: 'film', year: 2022 },
    ],
    relationships: [
      { target: 'tony-stark', type: 'Strategic Ally', note: 'Calculated 14,000,605 outcomes on Titan' },
      { target: 'wanda-maximoff', type: 'Adversary / Mirror', note: 'Clashed over multiverse incursion ethics' },
    ],
    evolution: [
      {
        period: 'Metro-General Surgeon',
        summary: 'Precision-obsessed medical prodigy seeking nerve restoration.',
        changes: ['Loses surgical dexterity', 'Travels to Kamar-Taj'],
      },
      {
        period: 'Sanctum Keeper',
        summary: 'Defends Earth from Dormammu via a recursive time loop.',
        changes: ['Masters Eye of Agamotto'],
      },
      {
        period: 'Multiverse Navigator',
        summary: 'Confronts variant selves and incursion threats across realities.',
        changes: ['Awakens third eye sight'],
      },
    ],
  },
  {
    slug: 'wanda-maximoff',
    franchise: 'mcu',
    name: 'Wanda Maximoff',
    aliases: ['Scarlet Witch'],
    summary:
      'Probability-warping mystic whose grief reshaped an entire town into sitcom reality before unlocking chaos magic.',
    affiliations: ['Avengers'],
    abilityType: 'Mystic',
    era: 'Multiverse Saga',
    abilities: [
      { name: 'Intellect', rating: 3 },
      { name: 'Combat', rating: 4 },
      { name: 'Durability', rating: 3 },
      { name: 'Mystic', rating: 5, note: 'Hex reality projection & chaos runes' },
      { name: 'Leadership', rating: 2 },
      { name: 'Agility', rating: 4 },
    ],
    appearances: [
      { title: 'Age of Automation', kind: 'film', year: 2015 },
      { title: 'Westview Broadcast', kind: 'tv', year: 2021 },
      { title: 'Multiverse Convergence', kind: 'film', year: 2022 },
    ],
    relationships: [
      { target: 'steve-rogers', type: 'Mentor', note: 'Trained with the Avengers compound unit' },
      { target: 'stephen-strange', type: 'Adversary', note: 'Darkhold corruption pitted her against Kamar-Taj' },
    ],
    evolution: [
      {
        period: 'Sokovian Awakening (2015)',
        summary: 'Telekinetic prodigy joining the Avengers after losing her twin.',
        changes: ['Shifts allegiance from Ultron to Earth'],
      },
      {
        period: 'The Westview Hex (2023)',
        summary: 'Manifests a broadcast sanctuary from sorrow.',
        changes: ['Forges chaos runes', 'Claims Scarlet Witch mantle'],
      },
      {
        period: 'Mount Wundagore Redemption',
        summary: 'Collapses the Darkhold across all realities.',
        changes: ['Destroys the cursed citadel'],
      },
    ],
  },
];
