'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CanvasRoot } from '@/components/three/CanvasRoot';
import { ParticleField } from '@/components/three/ParticleField';
import { CameraRig } from '@/components/three/CameraRig';
import { useMotionPreferences } from '@/lib/a11y/MotionProvider';

function FloatingPrism() {
  const { reducedMotion } = useMotionPreferences();
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (!ref.current || reducedMotion) return;
    ref.current.rotation.y += delta * 0.55;
    ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.7) * 0.25;
  });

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

export function SecretRoomCanvas() {
  const fallback = (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_45%,rgba(212,175,55,0.22),#030308_75%)] p-6 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#D4AF37]">
        Secret Chamber Unlocked
      </p>
      <p className="mt-2 font-display text-2xl text-[#F3F4FF]">
        The Projection Sanctum
      </p>
      <p className="mt-2 max-w-md text-sm text-[#9EA3C7]">
        A timeless golden polyhedron suspended beyond the standard constellation.
      </p>
    </div>
  );

  return (
    <CanvasRoot
      ariaLabel="Secret 3D Projection Sanctum chamber"
      fallback={fallback}
      cameraPosition={[0, 0.5, 6.2]}
      fov={45}
    >
      <color attach="background" args={['#030308']} />
      <ambientLight intensity={0.45} />
      <pointLight position={[2, 3, 4]} intensity={2.2} color="#D4AF37" />
      <CameraRig basePosition={[0, 0.5, 6.2]} lookAt={[0, 0, 0]} parallaxStrength={0.35} />
      <ParticleField color="#FDE68A" accent="#D4AF37" countOverride={2500} spread={14} />
      <FloatingPrism />
    </CanvasRoot>
  );
}
