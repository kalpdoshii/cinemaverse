import type { Actor, Character, Provenance } from '../../../../src/data/schema';
import { slugifyId } from './titles';

export interface RawCharacterSeed {
  slug: string;
  name: string;
  aliases?: string[];
  summary: string;
  affiliations: string[];
  teams?: string[];
  abilityType: string;
  era: string;
  abilities?: Character['abilities'];
  appearances: Character['appearances'];
  appearanceIds: string[];
  firstAppearance: string;
  relationships?: Character['relationships'];
  evolution?: Character['evolution'];
  variantOf?: string | null;
  variants?: string[];
  earthDesignation?: string | null;
  status?: Character['status'];
  actorNames?: string[];
  canonStatus?: Character['canonStatus'];
  prov: Provenance;
}

const DEFAULT_ABILITIES: Character['abilities'] = [
  { name: 'Intellect', rating: 3 },
  { name: 'Combat', rating: 3 },
  { name: 'Durability', rating: 3 },
  { name: 'Mystic', rating: 1 },
  { name: 'Leadership', rating: 3 },
  { name: 'Agility', rating: 3 },
];

export function normalizeCharacter(raw: RawCharacterSeed): Character {
  const id = raw.slug.startsWith('char-') ? raw.slug : `char-${raw.slug}`;
  const slug = raw.slug.replace(/^char-/, '');
  return {
    id,
    slug,
    franchise: 'mcu',
    name: raw.name.trim(),
    aliases: raw.aliases ?? [],
    summary: raw.summary.trim(),
    affiliations: raw.affiliations,
    teams: raw.teams ?? raw.affiliations,
    abilityType: raw.abilityType,
    era: raw.era,
    abilities: raw.abilities && raw.abilities.length >= 3 ? raw.abilities : DEFAULT_ABILITIES,
    appearances: raw.appearances,
    appearanceIds: raw.appearanceIds,
    firstAppearance: raw.firstAppearance,
    relationships: raw.relationships ?? [],
    evolution:
      raw.evolution && raw.evolution.length >= 1
        ? raw.evolution
        : [
            {
              period: raw.era,
              summary: raw.summary.trim(),
              changes: [`First seen in ${raw.firstAppearance}`],
            },
          ],
    variantOf: raw.variantOf ?? null,
    variants: raw.variants ?? [],
    earthDesignation: raw.earthDesignation ?? 'Earth-616 (Sacred Timeline)',
    status: raw.status ?? { label: 'alive' },
    actorIds: (raw.actorNames ?? []).map((n) => `actor-${slugifyId(n)}`),
    canonStatus: raw.canonStatus ?? 'mcu-core',
    prov: raw.prov,
  };
}

export function buildActorsFromCharactersAndTitles(
  characters: Character[],
  actorNamesById: Map<string, string>,
  prov: Provenance
): Actor[] {
  const roleMap = new Map<string, Map<string, Set<string>>>();

  for (const ch of characters) {
    const cid = ch.id ?? `char-${ch.slug}`;
    for (const aid of ch.actorIds ?? []) {
      const charMap = roleMap.get(aid) ?? new Map<string, Set<string>>();
      const titleSet = charMap.get(cid) ?? new Set<string>();
      for (const tid of ch.appearanceIds ?? []) {
        titleSet.add(tid);
      }
      charMap.set(cid, titleSet);
      roleMap.set(aid, charMap);
    }
  }

  return Array.from(roleMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([actorId, charMap]) => ({
      id: actorId,
      name: actorNamesById.get(actorId) ?? actorId.replace(/^actor-/, '').replace(/-/g, ' '),
      tmdbId: null,
      roles: Array.from(charMap.entries()).map(([characterId, titleSet]) => ({
        characterId,
        titleIds: Array.from(titleSet).sort(),
      })),
      prov,
    }));
}
