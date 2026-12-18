'use client';

import React, { useMemo, useRef } from 'react';
import { CanvasRoot } from '@/components/three/CanvasRoot';
import { ParticleField } from '@/components/three/ParticleField';
import { CameraRig } from '@/components/three/CameraRig';
import { VolumetricBeam } from '@/components/three/VolumetricBeam';
import { Portal } from '@/components/three/Portal';
import type { Franchise } from '@/data/schema';

export interface HubConstellationCanvasProps {
  franchises: Franchise[];
  selectedSlug: string;
  onFocusUniverse: (franchise: Franchise) => void;
  onEnterUniverse: (franchise: Franchise) => void;
  fallback: React.ReactNode;
}

export function HubConstellationCanvas({
  franchises,
  selectedSlug,
  onFocusUniverse,
  onEnterUniverse,
  fallback,
}: HubConstellationCanvasProps) {
  const audioLevelRef = useRef(0);

  const positions = useMemo<[number, number, number][]>(() => {
    const count = franchises.length;
    return franchises.map((_, idx) => {
      const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
      const radiusX = 7.4;
      const radiusZ = 3.6;
      const x = Math.cos(angle) * radiusX;
      const z = Math.sin(angle) * radiusZ - 2.2;
      const y = Math.sin(angle * 2) * 1.45;
      return [x, y, z];
    });
  }, [franchises]);

  const active = franchises.find((f) => f.slug === selectedSlug) ?? franchises[0];

  return (
    <CanvasRoot
      ariaLabel="Interactive 3D constellation of nine cinematic universe portals"
      fallback={fallback}
      cameraPosition={[0, 0.8, 15.5]}
      fov={48}
      onAudioLevel={(lvl) => {
        audioLevelRef.current = lvl;
      }}
    >
      <color attach="background" args={['#030308']} />
      <fog attach="fog" args={[active?.theme.fog ?? '#0A0B1E', 10, 36]} />

      {/* Maximum 3 dynamic lights */}
      <ambientLight intensity={0.45} />
      <pointLight position={[0, 5, 6]} intensity={2.2} color={active?.theme.accent ?? '#2D6BFF'} />
      <pointLight position={[-8, -4, -3]} intensity={1.1} color="#8B4DFF" />

      <CameraRig basePosition={[0, 0.8, 15.5]} lookAt={[0, 0, -1.5]} parallaxStrength={0.42} />

      <ParticleField
        color={active?.theme.particle ?? '#9EA3C7'}
        accent={active?.theme.accent ?? '#2D6BFF'}
        audioLevelRef={audioLevelRef}
      />

      <VolumetricBeam
        position={[-3.5, 4.2, -6]}
        rotation={[0, 0, -0.25]}
        color={active?.theme.accent ?? '#2D6BFF'}
        opacity={0.14}
      />
      <VolumetricBeam
        position={[4.2, 4.2, -6]}
        rotation={[0, 0, 0.22]}
        color="#8B4DFF"
        opacity={0.11}
      />

      {franchises.map((f, idx) => (
        <Portal
          key={f.slug}
          franchise={f}
          position={positions[idx] ?? [0, 0, 0]}
          selected={f.slug === selectedSlug}
          onFocusUniverse={onFocusUniverse}
          onEnterUniverse={onEnterUniverse}
        />
      ))}
    </CanvasRoot>
  );
}
