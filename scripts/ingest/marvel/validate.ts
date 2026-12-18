import { ExtendedMarvelSnapshotSchema, type ExtendedMarvelSnapshot } from '../../../src/data/schema';

export interface ValidationIssue {
  level: 'error' | 'warning';
  code: string;
  message: string;
}

export function validateMarvelSnapshot(snapshot: ExtendedMarvelSnapshot): {
  valid: boolean;
  issues: ValidationIssue[];
} {
  const issues: ValidationIssue[] = [];

  const zodResult = ExtendedMarvelSnapshotSchema.safeParse(snapshot);
  if (!zodResult.success) {
    for (const err of zodResult.error.issues) {
      issues.push({
        level: 'error',
        code: 'ZOD_SCHEMA',
        message: `${err.path.join('.')}: ${err.message}`,
      });
    }
    return { valid: false, issues };
  }

  // Unique IDs and slugs
  const titleIds = new Set<string>();
  for (const t of snapshot.titles) {
    if (titleIds.has(t.id)) {
      issues.push({ level: 'error', code: 'DUP_TITLE_ID', message: `Duplicate title id: ${t.id}` });
    }
    titleIds.add(t.id);
  }

  const actorIds = new Set<string>();
  for (const a of snapshot.actors) {
    if (actorIds.has(a.id)) {
      issues.push({ level: 'error', code: 'DUP_ACTOR_ID', message: `Duplicate actor id: ${a.id}` });
    }
    actorIds.add(a.id);
  }

  const charIds = new Set<string>();
  const charSlugs = new Set<string>();
  for (const c of snapshot.characters) {
    const cid = c.id ?? c.slug;
    if (charIds.has(cid)) {
      issues.push({ level: 'error', code: 'DUP_CHAR_ID', message: `Duplicate character id: ${cid}` });
    }
    if (charSlugs.has(c.slug)) {
      issues.push({ level: 'error', code: 'DUP_CHAR_SLUG', message: `Duplicate character slug: ${c.slug}` });
    }
    charIds.add(cid);
    charSlugs.add(c.slug);
  }

  const branchIds = new Set<string>();
  for (const b of snapshot.branches) {
    if (branchIds.has(b.id)) {
      issues.push({ level: 'error', code: 'DUP_BRANCH_ID', message: `Duplicate branch id: ${b.id}` });
    }
    branchIds.add(b.id);
  }

  // Referential integrity: Title cast -> actorId & characterId
  for (const t of snapshot.titles) {
    for (const c of t.cast) {
      if (!actorIds.has(c.actorId)) {
        issues.push({
          level: 'error',
          code: 'MISSING_ACTOR_REF',
          message: `Title ${t.id} references missing actorId ${c.actorId}`,
        });
      }
      if (c.characterId && !charIds.has(c.characterId)) {
        issues.push({
          level: 'error',
          code: 'MISSING_CHAR_REF',
          message: `Title ${t.id} cast references missing characterId ${c.characterId}`,
        });
      }
    }
  }

  // Actor roles -> characterId & titleIds
  for (const a of snapshot.actors) {
    for (const role of a.roles) {
      if (!charIds.has(role.characterId)) {
        issues.push({
          level: 'error',
          code: 'ACTOR_MISSING_CHAR',
          message: `Actor ${a.id} references missing characterId ${role.characterId}`,
        });
      }
      for (const tid of role.titleIds) {
        if (!titleIds.has(tid)) {
          issues.push({
            level: 'error',
            code: 'ACTOR_MISSING_TITLE',
            message: `Actor ${a.id} references missing titleId ${tid}`,
          });
        }
      }
    }
  }

  // Character -> appearanceIds, actorIds, relationships, variantOf
  for (const c of snapshot.characters) {
    for (const tid of c.appearanceIds ?? []) {
      if (!titleIds.has(tid)) {
        issues.push({
          level: 'error',
          code: 'CHAR_MISSING_TITLE',
          message: `Character ${c.slug} references missing title ${tid}`,
        });
      }
    }
    for (const aid of c.actorIds ?? []) {
      if (!actorIds.has(aid)) {
        issues.push({
          level: 'error',
          code: 'CHAR_MISSING_ACTOR',
          message: `Character ${c.slug} references missing actor ${aid}`,
        });
      }
    }
    for (const rel of c.relationships) {
      if (!charIds.has(rel.target) && !charSlugs.has(rel.target)) {
        issues.push({
          level: 'error',
          code: 'CHAR_MISSING_REL',
          message: `Character ${c.slug} relationship points to missing target ${rel.target}`,
        });
      }
    }
    if (c.variantOf && !charIds.has(c.variantOf)) {
      issues.push({
        level: 'error',
        code: 'CHAR_MISSING_VARIANT_PARENT',
        message: `Character ${c.slug} variantOf points to missing character ${c.variantOf}`,
      });
    }
  }

  // Timeline events -> branchId, titleIds, characters, and unique sortKey per branch
  const sortKeysByBranch = new Map<string, Set<number>>();
  for (const ev of snapshot.events) {
    const bId = ev.branchId ?? ev.trackId;
    if (!branchIds.has(bId)) {
      issues.push({
        level: 'error',
        code: 'EVENT_MISSING_BRANCH',
        message: `Event ${ev.id} references missing branch ${bId}`,
      });
    }
    const used = sortKeysByBranch.get(bId) ?? new Set<number>();
    if (used.has(ev.sortKey)) {
      issues.push({
        level: 'error',
        code: 'DUP_BRANCH_SORTKEY',
        message: `Branch ${bId} has duplicate sortKey ${ev.sortKey} (event ${ev.id})`,
      });
    }
    used.add(ev.sortKey);
    sortKeysByBranch.set(bId, used);

    for (const tid of ev.titleIds ?? []) {
      if (!titleIds.has(tid)) {
        issues.push({
          level: 'error',
          code: 'EVENT_MISSING_TITLE',
          message: `Event ${ev.id} references missing title ${tid}`,
        });
      }
    }
    for (const cid of ev.characters) {
      if (!charSlugs.has(cid) && !charIds.has(cid)) {
        issues.push({
          level: 'error',
          code: 'EVENT_MISSING_CHAR',
          message: `Event ${ev.id} references missing character ${cid}`,
        });
      }
    }
  }

  // Artifacts & Places references
  for (const art of snapshot.artifacts) {
    for (const w of art.wielders) {
      if (!charIds.has(w.characterId)) {
        issues.push({
          level: 'error',
          code: 'ARTIFACT_MISSING_CHAR',
          message: `Artifact ${art.id} references missing character ${w.characterId}`,
        });
      }
      if (!titleIds.has(w.titleId)) {
        issues.push({
          level: 'error',
          code: 'ARTIFACT_MISSING_TITLE',
          message: `Artifact ${art.id} references missing title ${w.titleId}`,
        });
      }
    }
  }

  for (const p of snapshot.places) {
    for (const tid of p.appearances) {
      if (!titleIds.has(tid)) {
        issues.push({
          level: 'error',
          code: 'PLACE_MISSING_TITLE',
          message: `Place ${p.id} references missing title ${tid}`,
        });
      }
    }
  }

  return {
    valid: issues.filter((i) => i.level === 'error').length === 0,
    issues,
  };
}
