import type { Character } from '@/data/schema';

export const starWarsCharacters: Character[] = [
  {
    slug: 'luke-skywalker',
    franchise: 'star-wars',
    name: 'Luke Skywalker',
    aliases: ['Red Five', 'Jedi Master'],
    summary:
      'Moisture-farm dreamer from Tatooine who walked the Jedi path and redeemed his father through compassion.',
    affiliations: ['Rebel Alliance', 'Jedi Order', 'Rogue Squadron'],
    abilityType: 'Force',
    era: 'Galactic Civil War',
    abilities: [
      { name: 'Intellect', rating: 4 },
      { name: 'Combat', rating: 5, note: 'Form V lightsaber mastery' },
      { name: 'Durability', rating: 3 },
      { name: 'Mystic', rating: 5, note: 'Force projection across star systems' },
      { name: 'Leadership', rating: 4 },
      { name: 'Agility', rating: 4, note: 'X-Wing trench ace' },
    ],
    appearances: [
      { title: 'Binary Sunset: Rebellion Spark', kind: 'film', year: 1977 },
      { title: 'Return to Balance', kind: 'film', year: 1983 },
    ],
    relationships: [
      { target: 'leia-organa', type: 'Twin Sister', note: 'Shared Skywalker Force resonance' },
      { target: 'darth-vader', type: 'Father / Adversary', note: 'Refused to strike him down on Death Star II' },
    ],
    evolution: [
      { period: 'Tatooine Farmboy', summary: 'Watches twin suns while longing for the stars.', changes: ['Receives father’s blue saber'] },
      { period: 'Green-Blade Knight', summary: 'Rejects the dark side before the Emperor.', changes: ['Redeems Anakin Skywalker'] },
      { period: 'Ahch-To Legend', summary: 'Projects himself across the galaxy to inspire resistance.', changes: ['Becomes one with the Force'] },
    ],
  },
  {
    slug: 'leia-organa',
    franchise: 'star-wars',
    name: 'Leia Organa',
    aliases: ['Princess of Alderaan', 'General Organa'],
    summary:
      'Fearless diplomat, strategist, and Force-sensitive commander leading both Rebellion and Resistance.',
    affiliations: ['Rebel Alliance', 'New Republic', 'Resistance'],
    abilityType: 'Tactical',
    era: 'Galactic Civil War',
    abilities: [
      { name: 'Intellect', rating: 5 },
      { name: 'Combat', rating: 3 },
      { name: 'Durability', rating: 4 },
      { name: 'Mystic', rating: 4, note: 'Trained Jedi sensitivity' },
      { name: 'Leadership', rating: 5 },
      { name: 'Agility', rating: 3 },
    ],
    appearances: [{ title: 'Binary Sunset: Rebellion Spark', kind: 'film', year: 1977 }],
    relationships: [
      { target: 'luke-skywalker', type: 'Twin Brother', note: 'Sensed his distress at Cloud City' },
    ],
    evolution: [
      { period: 'Imperial Senator', summary: 'Smuggles Death Star schematics aboard Tantive IV.', changes: ['Joins Yavin command'] },
      { period: 'Resistance General', summary: 'Mentors a new generation of Jedi.', changes: ['Reaches out to Ben Solo'] },
    ],
  },
  {
    slug: 'darth-vader',
    franchise: 'star-wars',
    name: 'Darth Vader',
    aliases: ['Anakin Skywalker', 'Dark Lord of the Sith'],
    summary:
      'Tragic prodigy whose fall reshaped the galaxy until his son’s mercy rekindled his humanity.',
    affiliations: ['Galactic Empire', 'Jedi Order (former)'],
    abilityType: 'Force',
    era: 'Clone Wars & Empire',
    abilities: [
      { name: 'Intellect', rating: 4 },
      { name: 'Combat', rating: 5 },
      { name: 'Durability', rating: 5 },
      { name: 'Mystic', rating: 5 },
      { name: 'Leadership', rating: 4 },
      { name: 'Agility', rating: 3 },
    ],
    appearances: [{ title: 'Binary Sunset: Rebellion Spark', kind: 'film', year: 1977 }],
    relationships: [
      { target: 'luke-skywalker', type: 'Son', note: 'Saved Luke aboard the second Death Star' },
    ],
    evolution: [
      { period: 'Hero With No Fear', summary: 'Bold Clone Wars general and starfighter pilot.', changes: ['Falls on Mustafar'] },
      { period: 'Redeemed Father', summary: 'Overthrows Sidious to protect his son.', changes: ['Restores balance'] },
    ],
  },
];
