import { z } from 'zod';

export const UniverseThemeSchema = z.object({
  accent: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  fog: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  particle: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  lightTemp: z.number().min(1500).max(12000),
  portal: z.object({
    shader: z.enum(['vortex', 'prism', 'chronos', 'aether', 'rift', 'nebula', 'ember', 'spire', 'cipher']),
    geometry: z.enum(['torus', 'icosahedron', 'octahedron', 'ring-array', 'tesseract', 'helix', 'crown', 'orb', 'lens']),
  }),
  ambientAudio: z.string().optional(),
});

export const FranchiseSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  tagline: z.string().min(1),
  overview: z.string().min(10),
  eraLabel: z.string().min(1),
  theme: UniverseThemeSchema,
  tmdb: z
    .object({
      collectionIds: z.array(z.number().int().positive()).optional(),
      tvIds: z.array(z.number().int().positive()).optional(),
    })
    .optional(),
  stats: z
    .object({
      characters: z.number().int().nonnegative(),
      events: z.number().int().nonnegative(),
    })
    .optional(),
  sceneSlugs: z.array(z.string()),
});

export const CharacterAbilitySchema = z.object({
  name: z.string().min(1),
  rating: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  note: z.string().optional(),
});

export const CharacterAppearanceSchema = z.object({
  title: z.string().min(1),
  kind: z.enum(['film', 'tv', 'other']),
  year: z.number().int().optional(),
  tmdbId: z.number().int().optional(),
});

export const CharacterRelationshipSchema = z.object({
  target: z.string().min(1),
  type: z.string().min(1),
  note: z.string().optional(),
});

export const CharacterEvolutionSchema = z.object({
  period: z.string().min(1),
  summary: z.string().min(1),
  changes: z.array(z.string().min(1)),
});

export const CharacterSchema = z.object({
  slug: z.string().min(1),
  franchise: z.string().min(1),
  name: z.string().min(1),
  aliases: z.array(z.string()),
  summary: z.string().min(10),
  affiliations: z.array(z.string()),
  abilityType: z.string().min(1),
  era: z.string().min(1),
  abilities: z.array(CharacterAbilitySchema).min(3),
  appearances: z.array(CharacterAppearanceSchema).min(1),
  relationships: z.array(CharacterRelationshipSchema),
  evolution: z.array(CharacterEvolutionSchema).min(2),
  media: z
    .object({
      image: z.string().optional(),
      credit: z.string().optional(),
    })
    .optional(),
});

export const TimelineEventSchema = z.object({
  id: z.string().min(1),
  franchise: z.string().min(1),
  title: z.string().min(1),
  inUniverseDate: z.string().min(1),
  sortKey: z.number(),
  releaseRef: z.string().optional(),
  trackId: z.string().min(1),
  branchOf: z.string().optional(),
  kind: z.enum(['canon', 'alternate', 'crossover']),
  eventType: z.enum(['origin', 'conflict', 'convergence', 'turning-point', 'revelation']),
  era: z.string().min(1),
  characters: z.array(z.string()),
  crossoverWith: z.array(z.string()).optional(),
  summary: z.string().min(10),
});

export const SceneHotspotSchema = z.object({
  id: z.string().min(1),
  position: z.tuple([z.number(), z.number(), z.number()]),
  title: z.string().min(1),
  lore: z.string().min(10),
  secretId: z.string().optional(),
  triviaId: z.string().optional(),
});

export const SceneSchema = z.object({
  slug: z.string().min(1),
  franchise: z.string().min(1),
  title: z.string().min(1),
  mood: z.string().min(1),
  environmentPreset: z.enum([
    'rooftop-rain',
    'candle-hall',
    'neon-basement',
    'desert-outpost',
    'frozen-citadel',
    'misty-shire',
    'victorian-study',
    'cosmic-observatory',
    'watchtower-nexus',
  ]),
  description: z.string().min(10),
  model: z.string().optional(),
  cameraStops: z.array(
    z.object({
      label: z.string(),
      position: z.tuple([z.number(), z.number(), z.number()]),
      target: z.tuple([z.number(), z.number(), z.number()]),
    })
  ),
  hotspots: z.array(SceneHotspotSchema).min(3),
  trivia: z
    .array(
      z.object({
        id: z.string(),
        question: z.string(),
        options: z.array(z.string()),
        answer: z.string(),
        explanation: z.string(),
      })
    )
    .optional(),
});

export const QuestionSchema = z.object({
  id: z.string().min(1),
  game: z.enum(['clue', 'silhouette', 'dialogue', 'timeline', 'quiz']),
  franchise: z.string().min(1),
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  prompt: z.string().min(1),
  clues: z.array(z.string()).optional(),
  silhouetteMotif: z.string().optional(),
  options: z.array(z.string()).optional(),
  answer: z.union([z.string(), z.array(z.string())]),
  hints: z.array(z.string()).min(1),
  explanation: z.string().min(5),
});

export const WhatIfTemplateSchema = z.object({
  id: z.string().min(1),
  franchise: z.string().min(1),
  title: z.string().min(1),
  divergence: z.string().min(1),
  variables: z.array(z.string()).min(1),
  beats: z
    .array(
      z.object({
        text: z.string().min(10),
        mood: z.string().min(1),
      })
    )
    .min(3),
});

export const SecretSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  hint: z.string().min(5),
  category: z.enum(['keypress', 'hotspot', 'constellation', 'pattern', 'time', 'arena', 'whatif']),
  reward: z.object({
    type: z.enum(['room', 'teaser', 'cosmetic', 'achievement']),
    label: z.string().min(1),
    description: z.string().min(1),
  }),
  hidden: z.boolean(),
});

export const FranchiseBundleSchema = z.object({
  franchise: FranchiseSchema,
  characters: z.array(CharacterSchema),
  events: z.array(TimelineEventSchema),
  scenes: z.array(SceneSchema),
  questions: z.array(QuestionSchema),
});

export type UniverseTheme = z.infer<typeof UniverseThemeSchema>;
export type Franchise = z.infer<typeof FranchiseSchema>;
export type Character = z.infer<typeof CharacterSchema>;
export type TimelineEvent = z.infer<typeof TimelineEventSchema>;
export type Scene = z.infer<typeof SceneSchema>;
export type SceneHotspot = z.infer<typeof SceneHotspotSchema>;
export type Question = z.infer<typeof QuestionSchema>;
export type WhatIfTemplate = z.infer<typeof WhatIfTemplateSchema>;
export type Secret = z.infer<typeof SecretSchema>;
export type FranchiseBundle = z.infer<typeof FranchiseBundleSchema>;
