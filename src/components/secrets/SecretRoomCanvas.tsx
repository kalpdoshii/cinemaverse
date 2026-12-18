'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CanvasRoot } from '@/components/three/CanvasRoot';
import { ParticleField } from '@/components/three/ParticleField';
import { CameraRig } from '@/components/three/CameraRig';
import { useMotionPreferences } from '@/lib/a11y/MotionProvider';

function FloatingPrism({ variant }: { variant: 'projection' | 'tva' }) {
  const { reducedMotion } = useMotionPreferences();
  const ref = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    if (ref.current) {
      ref.current.rotation.y += delta * 0.55;
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.7) * 0.25;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.35;
      ringRef.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.5) * 0.4;
    }
  });

  if (variant === 'tva') {
    return (
      <group>
        <mesh ref={ref}>
          <torusKnotGeometry args={[1.05, 0.22, 96, 16]} />
          <meshStandardMaterial
            color="#F59E0B"
            emissive="#D97706"
            emissiveIntensity={1.1}
            wireframe
          />
        </mesh>
        <mesh ref={ringRef}>
          <torusGeometry args={[2.1, 0.04, 16, 80]} />
          <meshStandardMaterial
            color="#FDE68A"
            emissive="#F59E0B"
            emissiveIntensity={0.8}
          />
        </mesh>
      </group>
    );
  }

  return (
    <mesh ref={ref}>
      <octahedronGeometry args={[1.35, 0]} />
      <meshStandardMaterial
        color="#D4AF37"
        emissive="#D4AF37"
        emissiveIntensity={0.9}
        wireframe
      />
    </mesh>
  );
}

export function SecretRoomCanvas({
  variant = 'projection',
}: {
  variant?: 'projection' | 'tva';
}) {
  const isTva = variant === 'tva';
  const fallback = (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_45%,rgba(212,175,55,0.22),#030308_75%)] p-6 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#D4AF37]">
        Secret Chamber Unlocked
      </p>
      <p className="mt-2 font-display text-2xl text-[#F3F4FF]">
        {isTva ? 'TVA Time-Theater Sanctum' : 'The Projection Sanctum'}
      </p>
      <p className="mt-2 max-w-md text-sm text-[#9EA3C7]">
        {isTva
          ? 'The golden Temporal Loom braiding raw multiverse time into a single luminous ring.'
          : 'A timeless golden polyhedron suspended beyond the standard constellation.'}
      </p>
    </div>
  );

  return (
    <CanvasRoot
      ariaLabel={isTva ? 'Secret 3D TVA Time-Theater Sanctum chamber' : 'Secret 3D Projection Sanctum chamber'}
      fallback={fallback}
      cameraPosition={[0, 0.5, 6.2]}
      fov={45}
    >
      <color attach="background" args={['#030308']} />
      <ambientLight intensity={0.45} />
      <pointLight position={[2, 3, 4]} intensity={2.2} color={isTva ? '#F59E0B' : '#D4AF37'} />
      <CameraRig basePosition={[0, 0.5, 6.2]} lookAt={[0, 0, 0]} parallaxStrength={0.35} />
      <ParticleField
        color={isTva ? '#FBBF24' : '#FDE68A'}
        accent={isTva ? '#F59E0B' : '#D4AF37'}
        countOverride={2500}
        spread={14}
      />
      <FloatingPrism variant={variant} />
    </CanvasRoot>
  );
}
