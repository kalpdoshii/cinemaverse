'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CanvasRoot } from '@/components/three/CanvasRoot';
import { CameraRig } from '@/components/three/CameraRig';
import { ParticleField } from '@/components/three/ParticleField';
import { VolumetricBeam } from '@/components/three/VolumetricBeam';
import type { Franchise, Scene, SceneHotspot } from '@/data/schema';
import { useMotionPreferences } from '@/lib/a11y/MotionProvider';

function HotspotOrb({
  hotspot,
  active,
  discovered,
  accent,
  onSelect,
}: {
  hotspot: SceneHotspot;
  active: boolean;
  discovered: boolean;
  accent: string;
  onSelect: (h: SceneHotspot) => void;
}) {
  const { reducedMotion } = useMotionPreferences();
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ref.current || reducedMotion) return;
    ref.current.position.y =
      hotspot.position[1] + Math.sin(state.clock.elapsedTime * 2 + hotspot.position[0]) * 0.08;
    ref.current.rotation.y += 0.015;
  });

  const orbColor = active ? '#D4AF37' : discovered ? '#10B981' : accent;

  return (
    <mesh
      ref={ref}
      position={hotspot.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(hotspot);
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      <octahedronGeometry args={[active ? 0.34 : 0.26, 0]} />
      <meshStandardMaterial
        color={orbColor}
        emissive={orbColor}
        emissiveIntensity={active ? 1.8 : 1.0}
        roughness={0.2}
        metalness={0.6}
      />
    </mesh>
  );
}

function ProceduralArchitecture({
  preset,
  accent,
}: {
  preset: Scene['environmentPreset'];
  accent: string;
}) {
  const isOutdoor =
    preset === 'rooftop-rain' ||
    preset === 'desert-outpost' ||
    preset === 'frozen-citadel' ||
    preset === 'misty-shire';

  return (
    <group>
      {/* Floor / Terrace */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[9.5, 48]} />
        <meshStandardMaterial
          color={preset === 'frozen-citadel' ? '#1e293b' : preset === 'misty-shire' ? '#14261c' : '#12142b'}
          roughness={0.65}
          metalness={0.25}
        />
      </mesh>

      {/* Architectural Pillars & Layered Skyline / Arches */}
      {[-3.6, 3.6].map((x) => (
        <mesh key={x} position={[x, 1.8, -2.5]}>
          <boxGeometry args={[0.7, 3.6, 0.7]} />
          <meshStandardMaterial color="#181b3a" roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
      {[-6.2, -4.8, 4.8, 6.2].map((x, idx) => (
        <mesh key={`bg-${x}`} position={[x, 1.5 + (idx % 2) * 1.1, -5.5]}>
          <boxGeometry args={[1.1, 3.2 + (idx % 2) * 2.2, 1.1]} />
          <meshStandardMaterial color="#0b0e24" roughness={0.7} metalness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.4, 3.55, 64]} />
        <meshBasicMaterial color="#D4AF37" transparent opacity={0.35} />
      </mesh>

      {/* Central Symbolic Sculpture */}
      <mesh position={[0, 1.4, -2.5]}>
        <torusGeometry args={[1.45, 0.08, 16, 48]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.65} />
      </mesh>

      {/* Environment-specific detail props */}
      {preset === 'desert-outpost' && (
        <>
          <mesh position={[-1.4, 3.6, -9]}>
            <sphereGeometry args={[0.9, 24, 24]} />
            <meshBasicMaterial color="#FCD34D" />
          </mesh>
          <mesh position={[1.2, 3.1, -10]}>
            <sphereGeometry args={[0.55, 24, 24]} />
            <meshBasicMaterial color="#F97316" />
          </mesh>
        </>
      )}

      {preset === 'candle-hall' && (
        <group>
          {[-2.2, -1.0, 0, 1.0, 2.2].map((x, idx) => (
            <mesh key={x} position={[x, 3.2 + (idx % 2) * 0.4, -1]}>
              <cylinderGeometry args={[0.04, 0.04, 0.35, 10]} />
              <meshStandardMaterial color="#FDE68A" emissive="#F59E0B" emissiveIntensity={1.6} />
            </mesh>
          ))}
        </group>
      )}

      {!isOutdoor && (
        <mesh position={[0, 4.4, -2.2]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.5, 4.5, 32]} />
          <meshBasicMaterial color={accent} transparent opacity={0.14} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

export function SceneDioramaCanvas({
  scene,
  franchise,
  cameraStopIndex,
  activeHotspotId,
  discoveredHotspots,
  onSelectHotspot,
  fallback,
}: {
  scene: Scene;
  franchise: Franchise;
  cameraStopIndex: number;
  activeHotspotId: string | null;
  discoveredHotspots: string[];
  onSelectHotspot: (h: SceneHotspot) => void;
  fallback: React.ReactNode;
}) {
  const stop = scene.cameraStops[cameraStopIndex] ?? scene.cameraStops[0]!;

  return (
    <CanvasRoot
      ariaLabel={`Interactive 3D diorama for ${scene.title}`}
      fallback={fallback}
      cameraPosition={stop.position}
      fov={48}
    >
      <color attach="background" args={['#030308']} />
      <fog attach="fog" args={[franchise.theme.fog, 5, 24]} />

      <ambientLight intensity={0.45} />
      <pointLight position={[0, 4.5, 3]} intensity={2.2} color={franchise.theme.accent} />
      <pointLight position={[-4, 2.5, -2]} intensity={1.1} color={franchise.theme.particle} />

      <CameraRig
        basePosition={stop.position}
        lookAt={stop.target}
        parallaxStrength={0.28}
      />

      <ParticleField
        color={franchise.theme.particle}
        accent={franchise.theme.accent}
        spread={16}
        countOverride={3200}
      />

      <VolumetricBeam
        position={[0, 4.2, -2]}
        color={franchise.theme.accent}
        opacity={0.16}
        scale={[2.2, 6, 2.2]}
      />

      <ProceduralArchitecture
        preset={scene.environmentPreset}
        accent={franchise.theme.accent}
      />

      {scene.hotspots.map((hs) => (
        <HotspotOrb
          key={hs.id}
          hotspot={hs}
          active={hs.id === activeHotspotId}
          discovered={discoveredHotspots.includes(hs.id)}
          accent={franchise.theme.accent}
          onSelect={onSelectHotspot}
        />
      ))}
    </CanvasRoot>
  );
}
