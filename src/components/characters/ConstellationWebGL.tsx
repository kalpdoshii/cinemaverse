'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import type { Character, Franchise } from '@/data/schema';
import type { GraphWorkerNodeOutput } from '@/workers/graphLayout.worker';
import { CanvasRoot } from '@/components/three/CanvasRoot';
import { useMotionPreferences } from '@/lib/a11y/MotionProvider';

interface GraphSceneProps {
  characters: Character[];
  positions: Map<string, [number, number, number]>;
  accentByFranchise: Map<string, string>;
  selectedSlug: string | null;
  highlightedPath: Set<string>;
  onSelect: (slug: string) => void;
}

function InstancedNodes({
  characters,
  positions,
  accentByFranchise,
  selectedSlug,
  highlightedPath,
  onSelect,
}: GraphSceneProps) {
  const { reducedMotion } = useMotionPreferences();
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const count = characters.length;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh || count === 0) return;

    for (let i = 0; i < count; i++) {
      const ch = characters[i]!;
      const p = positions.get(ch.slug) ?? [0, 0, 0];
      const isSelected = ch.slug === selectedSlug;
      const inPath = highlightedPath.has(ch.slug);
      const scale = isSelected ? 1.85 : inPath ? 1.45 : (ch.appearanceIds?.length ?? 1) > 3 ? 1.2 : 0.72;

      dummy.position.set(p[0], p[1], p[2]);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      const hex = isSelected || inPath ? '#D4AF37' : accentByFranchise.get(ch.franchise) ?? '#2D6BFF';
      colorObj.set(hex);
      mesh.setColorAt(i, colorObj);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [accentByFranchise, characters, colorObj, count, dummy, highlightedPath, positions, selectedSlug]);

  useFrame((_, delta) => {
    if (meshRef.current && !reducedMotion && selectedSlug === null && highlightedPath.size === 0) {
      meshRef.current.rotation.y += delta * 0.04;
    }
  });

  // Edge line segments for highlighted path or core relationships
  const lineGeo = useMemo(() => {
    const pts: number[] = [];
    const bySlug = new Map(characters.map((c) => [c.slug, c]));
    for (const ch of characters) {
      const a = positions.get(ch.slug);
      if (!a) continue;
      for (const rel of ch.relationships) {
        if (!bySlug.has(rel.target)) continue;
        const b = positions.get(rel.target);
        if (!b) continue;
        pts.push(a[0], a[1], a[2], b[0], b[1], b[2]);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return geo;
  }, [characters, positions]);

  useEffect(() => {
    return () => {
      lineGeo.dispose();
    };
  }, [lineGeo]);

  // LOD labels: show up to 14 key/selected/path/hovered nodes so screen stays legible
  const labeledChars = useMemo(() => {
    const picks: Character[] = [];
    for (let i = 0; i < characters.length; i++) {
      const ch = characters[i]!;
      const isSpecial =
        ch.slug === selectedSlug ||
        highlightedPath.has(ch.slug) ||
        i === hoveredIdx ||
        (ch.appearanceIds?.length ?? 0) >= 5;
      if (isSpecial && picks.length < 16) {
        picks.push(ch);
      }
    }
    return picks;
  }, [characters, highlightedPath, hoveredIdx, selectedSlug]);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.instanceId !== undefined && characters[e.instanceId]) {
      onSelect(characters[e.instanceId]!.slug);
    }
  };

  return (
    <group>
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#9EA3C7" transparent opacity={0.22} />
      </lineSegments>

      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, Math.max(count, 1)]}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (e.instanceId !== undefined) setHoveredIdx(e.instanceId);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredIdx(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[0.42, 12, 12]} />
        <meshStandardMaterial roughness={0.25} metalness={0.5} />
      </instancedMesh>

      {labeledChars.map((ch) => {
        const p = positions.get(ch.slug);
        if (!p) return null;
        return (
          <Html key={ch.slug} position={[p[0], p[1] + 0.9, p[2]]} center distanceFactor={28}>
            <span className="px-2 py-0.5 rounded-full bg-[#030308]/85 border border-white/15 text-[10px] font-mono text-[#F3F4FF] whitespace-nowrap pointer-events-none">
              {ch.name}
            </span>
          </Html>
        );
      })}
    </group>
  );
}

export function ConstellationWebGL({
  characters,
  franchises,
  selectedSlug,
  highlightedPath,
  clusterByTeam,
  onSelectCharacter,
  fallback2D,
}: {
  characters: Character[];
  franchises: Franchise[];
  selectedSlug: string | null;
  highlightedPath: string[];
  clusterByTeam: boolean;
  onSelectCharacter: (slug: string) => void;
  fallback2D: React.ReactNode;
}) {
  const [positions, setPositions] = useState<Map<string, [number, number, number]>>(
    () => new Map()
  );

  const accentByFranchise = useMemo(
    () => new Map(franchises.map((f) => [f.slug, f.theme.accent])),
    [franchises]
  );

  useEffect(() => {
    const slugIndex = new Map(characters.map((c, idx) => [c.slug, idx]));
    const edges: Array<[number, number]> = [];
    characters.forEach((c, i) => {
      c.relationships.forEach((r) => {
        const j = slugIndex.get(r.target);
        if (j !== undefined && i < j) edges.push([i, j]);
      });
    });

    const computeFallback = () => {
      const m = new Map<string, [number, number, number]>();
      const n = Math.max(characters.length, 1);
      characters.forEach((c, i) => {
        const a = i * 2.3999632;
        const r = 4 + Math.sqrt(i / n) * 24;
        m.set(c.slug, [Math.cos(a) * r, ((i % 7) - 3) * 1.4, Math.sin(a) * r]);
      });
      setPositions(m);
    };

    if (typeof Worker === 'undefined') {
      computeFallback();
      return;
    }

    let worker: Worker | null = null;
    try {
      worker = new Worker(
        new URL('../../workers/graphLayout.worker.ts', import.meta.url)
      );
      worker.onmessage = (e: MessageEvent<GraphWorkerNodeOutput[]>) => {
        const m = new Map<string, [number, number, number]>();
        for (const item of e.data) {
          m.set(item.slug, [item.x, item.y, item.z]);
        }
        setPositions(m);
      };
      worker.postMessage({
        nodes: characters.map((c) => ({
          slug: c.slug,
          team: c.teams?.[0] ?? c.affiliations[0] ?? 'Archive',
          color: accentByFranchise.get(c.franchise) ?? '#2D6BFF',
        })),
        edges,
        clusterByTeam,
      });
    } catch {
      computeFallback();
    }

    return () => {
      worker?.terminate();
    };
  }, [accentByFranchise, characters, clusterByTeam]);

  const pathSet = useMemo(() => new Set(highlightedPath), [highlightedPath]);

  return (
    <div className="relative h-[460px] w-full rounded-3xl overflow-hidden border border-white/15 bg-[#030308]">
      <CanvasRoot
        ariaLabel="WebGL Instanced Character Relationship Constellation"
        fallback={fallback2D}
        cameraPosition={[0, 10, 44]}
        fov={48}
      >
        <color attach="background" args={['#030308']} />
        <ambientLight intensity={0.65} />
        <pointLight position={[12, 18, 22]} intensity={2.2} color="#2D6BFF" />
        <pointLight position={[-14, -10, -18]} intensity={1.4} color="#D4AF37" />
        <OrbitControls enableDamping dampingFactor={0.08} minDistance={12} maxDistance={75} />
        <InstancedNodes
          characters={characters}
          positions={positions}
          accentByFranchise={accentByFranchise}
          selectedSlug={selectedSlug}
          highlightedPath={pathSet}
          onSelect={onSelectCharacter}
        />
      </CanvasRoot>
    </div>
  );
}
