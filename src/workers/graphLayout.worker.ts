export interface GraphWorkerNodeInput {
  slug: string;
  team: string;
  color: string;
}

export interface GraphWorkerInput {
  nodes: GraphWorkerNodeInput[];
  edges: Array<[number, number]>;
  clusterByTeam: boolean;
}

export interface GraphWorkerNodeOutput {
  slug: string;
  x: number;
  y: number;
  z: number;
}

self.onmessage = (event: MessageEvent<GraphWorkerInput>) => {
  const { nodes, edges, clusterByTeam } = event.data;
  const count = Math.max(nodes.length, 1);

  // Team cluster centroids arranged on a spiral/ring
  const uniqueTeams = Array.from(new Set(nodes.map((n) => n.team)));
  const teamCentroid = new Map<string, { x: number; y: number; z: number }>();
  uniqueTeams.forEach((team, idx) => {
    const a = (idx / Math.max(uniqueTeams.length, 1)) * Math.PI * 2;
    const r = 18;
    teamCentroid.set(team, {
      x: Math.cos(a) * r,
      y: Math.sin(a * 2) * 5,
      z: Math.sin(a) * r,
    });
  });

  const pos = nodes.map((n, i) => {
    const goldenAngle = i * 2.3999632;
    const radius = 5 + Math.sqrt(i / count) * 24;
    const center = clusterByTeam ? teamCentroid.get(n.team) : undefined;
    return {
      slug: n.slug,
      x: (center?.x ?? 0) + Math.cos(goldenAngle) * (clusterByTeam ? 5 : radius),
      y: (center?.y ?? 0) + ((i % 7) - 3) * 1.4,
      z: (center?.z ?? 0) + Math.sin(goldenAngle) * (clusterByTeam ? 5 : radius),
      vx: 0,
      vy: 0,
      vz: 0,
    };
  });

  // 28 deterministic force-relaxation iterations off the main thread
  for (let step = 0; step < 28; step++) {
    for (let i = 0; i < pos.length; i++) {
      const a = pos[i]!;
      const target = clusterByTeam ? teamCentroid.get(nodes[i]!.team) : { x: 0, y: 0, z: 0 };
      a.vx += ((target?.x ?? 0) - a.x) * 0.018;
      a.vy += ((target?.y ?? 0) - a.y) * 0.018;
      a.vz += ((target?.z ?? 0) - a.z) * 0.018;
    }

    for (const [i, j] of edges) {
      const a = pos[i];
      const b = pos[j];
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dz = b.z - a.z;
      const dist = Math.max(Math.hypot(dx, dy, dz), 0.5);
      const pull = (dist - 4.5) * 0.02;
      a.vx += (dx / dist) * pull;
      a.vy += (dy / dist) * pull;
      a.vz += (dz / dist) * pull;
      b.vx -= (dx / dist) * pull;
      b.vy -= (dy / dist) * pull;
      b.vz -= (dz / dist) * pull;
    }

    for (const p of pos) {
      p.vx *= 0.8;
      p.vy *= 0.8;
      p.vz *= 0.8;
      p.x += p.vx;
      p.y += p.vy;
      p.z += p.vz;
    }
  }

  const out: GraphWorkerNodeOutput[] = pos.map(({ slug, x, y, z }) => ({ slug, x, y, z }));
  self.postMessage(out);
};
