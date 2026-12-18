export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  badge: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach-first-portal',
    title: 'Threshold Walker',
    description: 'Entered your first cinematic universe portal.',
    badge: 'Portal',
  },
  {
    id: 'ach-multiverse-wanderer',
    title: 'Multiverse Wanderer',
    description: 'Visited at least 3 distinct universes.',
    badge: 'Cosmos',
  },
  {
    id: 'ach-arena-challenger',
    title: 'Arena Challenger',
    description: 'Completed a full round in the Fan Challenge Arena.',
    badge: 'Arena',
  },
  {
    id: 'ach-arena-ace',
    title: 'Grand Archivist',
    description: 'Scored 400+ points in a single Fan Challenge Arena session.',
    badge: 'Gold',
  },
  {
    id: 'ach-scene-explorer',
    title: 'Scene Detective',
    description: 'Discovered 3 interactive hotspots inside Inside the Scene.',
    badge: 'Scene',
  },
  {
    id: 'ach-whatif-author',
    title: 'Timeline Weaver',
    description: 'Generated an alternate storyline in the What-If Machine.',
    badge: 'Branch',
  },
];
