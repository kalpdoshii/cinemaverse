import type { Character } from '@/data/schema';

export interface GraphPathResult {
  found: boolean;
  path: string[];
  steps: Array<{ from: string; to: string; via: string }>;
}

/**
 * Finds the shortest connection path between two characters across explicit relationships,
 * shared affiliations/teams, or co-appearances (BFS).
 */
export function findCharacterConnectionPath(
  characters: Character[],
  startSlug: string,
  targetSlug: string
): GraphPathResult {
  if (startSlug === targetSlug) {
    return { found: true, path: [startSlug], steps: [] };
  }

  const bySlug = new Map(characters.map((c) => [c.slug, c]));
  if (!bySlug.has(startSlug) || !bySlug.has(targetSlug)) {
    return { found: false, path: [], steps: [] };
  }

  const adj = new Map<string, Array<{ to: string; via: string }>>();
  const addEdge = (a: string, b: string, via: string) => {
    if (a === b) return;
    const list = adj.get(a) ?? [];
    if (!list.some((e) => e.to === b)) {
      list.push({ to: b, via });
      adj.set(a, list);
    }
  };

  // 1. Direct relationships
  for (const ch of characters) {
    for (const rel of ch.relationships) {
      if (bySlug.has(rel.target)) {
        addEdge(ch.slug, rel.target, rel.type);
        addEdge(rel.target, ch.slug, rel.type);
      }
    }
  }

  // 2. Shared title co-appearances (connect characters appearing in the same core title)
  const byTitle = new Map<string, string[]>();
  for (const ch of characters) {
    for (const tid of ch.appearanceIds ?? []) {
      const group = byTitle.get(tid) ?? [];
      group.push(ch.slug);
      byTitle.set(tid, group);
    }
  }

  for (const [tid, group] of byTitle.entries()) {
    const capped = group.slice(0, 30);
    for (let i = 0; i < capped.length; i++) {
      for (let j = i + 1; j < capped.length; j++) {
        addEdge(capped[i]!, capped[j]!, `Co-appeared in ${tid.replace(/-/g, ' ')}`);
        addEdge(capped[j]!, capped[i]!, `Co-appeared in ${tid.replace(/-/g, ' ')}`);
      }
    }
  }

  // BFS
  const queue: string[] = [startSlug];
  const parent = new Map<string, { prev: string; via: string } | null>([[startSlug, null]]);

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr === targetSlug) {
      const path: string[] = [];
      const steps: Array<{ from: string; to: string; via: string }> = [];
      let cursor: string | null = targetSlug;
      while (cursor) {
        path.unshift(cursor);
        const p = parent.get(cursor);
        if (p) {
          steps.unshift({ from: p.prev, to: cursor, via: p.via });
          cursor = p.prev;
        } else {
          cursor = null;
        }
      }
      return { found: true, path, steps };
    }

    for (const edge of adj.get(curr) ?? []) {
      if (!parent.has(edge.to)) {
        parent.set(edge.to, { prev: curr, via: edge.via });
        queue.push(edge.to);
      }
    }
  }

  return { found: false, path: [], steps: [] };
}
