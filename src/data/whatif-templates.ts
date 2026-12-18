import { WhatIfTemplateSchema, type WhatIfTemplate } from '@/data/schema';

const RAW_TEMPLATES: WhatIfTemplate[] = [
  {
    id: 'wif-mcu-accord',
    franchise: 'mcu',
    title: 'What If Tony Stark Never Revealed His Identity?',
    divergence: '2008 Press Conference — Stark sticks to the bodyguard alibi',
    variables: ['never meets', 'changes sides', 'survives', 'keeps secret'],
    beats: [
      {
        text: 'At the podium in Los Angeles, Stark reads the prepared alibi word for word. Shield keeps Iron Man classified as a covert tactical asset rather than a public celebrity.',
        mood: 'Controlled Shadow',
      },
      {
        text: 'Without public scrutiny, Stark builds an autonomous defense lattice years earlier, shifting the Sokovia tension into a silent cybernetic cold war between SHIELD and Hydra cells.',
        mood: 'Tactical Tension',
      },
      {
        text: 'When the Chitauri breach opens above Manhattan, an unfamiliar silver legion descends without fanfare—leaving civilians wondering who protects the skyline.',
        mood: 'Mythic Mystery',
      },
    ],
  },
  {
    id: 'wif-dcu-metropolis',
    franchise: 'dcu',
    title: 'What If Bruce Wayne Joined Clark Kent Before Gotham Split?',
    divergence: 'Daily Planet Gala — Immediate alliance instead of distrust',
    variables: ['allies early', 'never meets', 'changes sides', 'survives'],
    beats: [
      {
        text: 'Recognizing shared purpose behind the Metropolis skyline, Wayne shares encrypted LexCorp telemetry directly with Clark Kent over midnight coffee.',
        mood: 'Nocturnal Alliance',
      },
      {
        text: 'Together they intercept the Kryptonian scout ship reactivation before Doomsday can be awakened, sparing Metropolis a second devastation.',
        mood: 'Triumphant Dawn',
      },
      {
        text: 'The Justice League forms not out of grief, but out of preemptive solidarity—anchoring an orbital Watchtower years ahead of Steppenwolf’s arrival.',
        mood: 'Solar Hope',
      },
    ],
  },
  {
    id: 'wif-sw-mustafar',
    franchise: 'star-wars',
    title: 'What If Anakin Skywalker Trusted Mace Windu?',
    divergence: 'Chancellor’s Office, 19 BBY — Skywalker stays in the Council Chamber',
    variables: ['stays loyal', 'changes sides', 'survives', 'never meets'],
    beats: [
      {
        text: 'Choosing patience over panic, Anakin remains at the Temple while Windu confronts Palpatine, halting Order 66 before the clone relays ever transmit.',
        mood: 'Suspended Breath',
      },
      {
        text: 'In the aftermath, the Jedi Council reforms its rigid attachments doctrine—allowing Anakin and Padmé to raise Luke and Leia openly on Naboo.',
        mood: 'Golden Serenity',
      },
      {
        text: 'Twenty years later, twins trained in balance guard a peaceful Republic from Outer Rim splinter factions without ever knowing a Death Star.',
        mood: 'Radiant Balance',
      },
    ],
  },
  {
    id: 'wif-ww-hermione',
    franchise: 'wizarding-world',
    title: 'What If the Time-Turner Had Been Used at the Ministry?',
    divergence: 'Department of Mysteries, 1996 — One sandglass survives intact',
    variables: ['survives', 'changes sides', 'never meets'],
    beats: [
      {
        text: 'Amid shattering prophecy orbs, Hermione catches an undamaged Time-Turner before the shelf collapses into temporal shimmer.',
        mood: 'Amber Tension',
      },
      {
        text: 'Two turns backward allow Order reinforcements to enter the Veil Chamber minutes earlier, pulling Sirius Black clear of the archway.',
        mood: 'Electric Relief',
      },
      {
        text: 'With Sirius cleared and Dumbledore aided by an intact Order inner circle, the Horcrux hunt becomes a coordinated strike rather than a solitary flight.',
        mood: 'Resolute Hearth',
      },
    ],
  },
  {
    id: 'wif-st-lab',
    franchise: 'stranger-things',
    title: 'What If Eleven Sealed the Hawkins Gate in 1983?',
    divergence: 'Hawkins Middle School Hallway — Total closure instead of banishment',
    variables: ['survives', 'never meets', 'changes sides'],
    beats: [
      {
        text: 'Instead of disintegrating the Demogorgon alone, Eleven redirects the psychic feedback wave straight down into Hawkins Lab’s lower rift.',
        mood: 'Crimson Surge',
      },
      {
        text: 'The Mother Gate collapses years before Starcourt is built, trapping the Mind Flayer’s spores on the mirrored side of 1983.',
        mood: 'Synth Calm',
      },
      {
        text: 'High school life in Hawkins resumes under neon arcade lights—yet every walkie-talkie still crackles faintly on November 6th.',
        mood: 'Nostalgic Echo',
      },
    ],
  },
  {
    id: 'wif-av-flashpoint',
    franchise: 'arrowverse',
    title: 'What If Barry Allen Never Created Flashpoint?',
    divergence: 'Central City 2016 — Restraint at the doorway of the past',
    variables: ['stays restrained', 'changes sides', 'survives'],
    beats: [
      {
        text: 'Holding back at the edge of the Speed Force corridor, Barry lets history stand and returns to Team Flash with his grief intact.',
        mood: 'Emerald Stillness',
      },
      {
        text: 'Without Flashpoint’s timeline ripples, Savitar’s bootstrap paradox fails to coalesce and Diggle’s family timeline remains unbroken.',
        mood: 'Harmonic Equilibrium',
      },
      {
        text: 'When the Monitor arrives ahead of Crisis, Earth-1 stands stronger—yet Oliver still prepares for the ultimate sacrifice.',
        mood: 'Cosmic Resolve',
      },
    ],
  },
  {
    id: 'wif-got-wall',
    franchise: 'game-of-thrones',
    title: 'What If Jon Snow Left the Wall With Robb Stark?',
    divergence: 'Castle Black Yard, 298 AC — Oath delayed for brotherly aid',
    variables: ['changes sides', 'survives', 'never meets'],
    beats: [
      {
        text: 'Riding south alongside Robb’s northern vanguard, Jon brings Ghost and northern counsel to the Riverlands campaign.',
        mood: 'Iron Frost',
      },
      {
        text: 'Skeptical of Freys and Boltons alike, Jon persuades Robb to fortify Moat Cailin before marching toward the Twins, averting the Red Wedding.',
        mood: 'Stark Vigilance',
      },
      {
        text: 'A unified North still faces winter’s march—but with House Stark unbroken when Daenerys’ sails crest Dragonstone.',
        mood: 'Northern Dawn',
      },
    ],
  },
  {
    id: 'wif-lotr-gandalf',
    franchise: 'lotr',
    title: 'What If Boromir Survived Amon Hen?',
    divergence: 'Shores of Parth Galen — Aragorn reaches the horn call in time',
    variables: ['survives', 'changes sides', 'never meets'],
    beats: [
      {
        text: 'Hearing the Horn of Gondor seconds earlier, Aragorn, Legolas, and Gimli intercept the Uruk-hai vanguard before the final volley flies.',
        mood: 'Timber Echo',
      },
      {
        text: 'Humbled by his earlier lapse toward Frodo, Boromir rides beside Aragorn to Rohan and stands at the walls of Minas Tirith beside Faramir.',
        mood: 'Gondorian Pride',
      },
      {
        text: 'Father and sons reconcile beneath the White Tree before the Black Gate stand, reshaping the Fourth Age of Gondor.',
        mood: 'Golden Age',
      },
    ],
  },
  {
    id: 'wif-sh-reichenbach',
    franchise: 'sherlock-holmes',
    title: 'What If Moriarty Joined Holmes Instead of Opposing Him?',
    divergence: 'St. Bart’s Poolside — Mutual curiosity turns into an uneasy truce',
    variables: ['changes sides', 'never meets', 'survives'],
    beats: [
      {
        text: 'Recognizing that boredom is their shared adversary, Moriarty proposes an anonymous correspondence of unsolvable ciphers rather than war.',
        mood: 'Gaslight Intrigue',
      },
      {
        text: 'With Watson’s steady skepticism keeping the arrangement bounded, London’s underground syndicates collapse under anonymous tips.',
        mood: 'Calculated Peace',
      },
      {
        text: 'Yet at 221B, Holmes keeps a loaded revolver inside the mantlepiece—knowing no truce with a consulting criminal lasts forever.',
        mood: 'Violet Suspense',
      },
    ],
  },
];

export const WHAT_IF_TEMPLATES: WhatIfTemplate[] = RAW_TEMPLATES.map((t) =>
  WhatIfTemplateSchema.parse(t)
);
