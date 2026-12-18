'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import portalVert from '@/shaders/portal.vert.glsl';
import portalFrag from '@/shaders/portal.frag.glsl';
import type { Franchise } from '@/data/schema';
import { useMotionPreferences } from '@/lib/a11y/MotionProvider';

export interface PortalProps {
  franchise: Franchise;
  position: [number, number, number];
  selected?: boolean;
  onFocusUniverse: (franchise: Franchise) => void;
  onEnterUniverse: (franchise: Franchise) => void;
}

export function Portal({
  franchise,
  position,
  selected = false,
  onFocusUniverse,
  onEnterUniverse,
}: PortalProps) {
  const { reducedMotion } = useMotionPreferences();
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const hoverValue = useRef(0);

  const horizonMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: portalVert,
      fragmentShader: portalFrag,
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uHover: { value: 0 },
        uAccent: { value: new THREE.Color(franchise.theme.accent) },
        uPointer: { value: new THREE.Vector2(0, 0) },
      },
    });
  }, [franchise.theme.accent]);

  const matRef = useRef<THREE.ShaderMaterial>(horizonMaterial);

  useEffect(() => {
    matRef.current = horizonMaterial;
    return () => {
      horizonMaterial.dispose();
    };
  }, [horizonMaterial]);

  useFrame((state, delta) => {
    const active = hovered || selected ? 1 : 0;
    hoverValue.current = THREE.MathUtils.lerp(hoverValue.current, active, 1 - Math.exp(-delta * 6));

    const mat = matRef.current;
    if (mat) {
      mat.uniforms.uTime!.value = state.clock.elapsedTime;
      mat.uniforms.uHover!.value = hoverValue.current;
      mat.uniforms.uPointer!.value.copy(state.pointer);
    }

    if (groupRef.current && !reducedMotion) {
      groupRef.current.position.y =
        position[1] + Math.sin(state.clock.elapsedTime * 0.9 + position[0]) * 0.16;
    }
    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z += delta * (0.28 + hoverValue.current * 0.65);
      ringRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.4) * 0.2;
    }
  });

  const renderOuterMotif = () => {
    const geomType = franchise.theme.portal.geometry;
    switch (geomType) {
      case 'icosahedron':
        return <icosahedronGeometry args={[1.38, 0]} />;
      case 'octahedron':
        return <octahedronGeometry args={[1.42, 0]} />;
      case 'tesseract':
        return <boxGeometry args={[1.85, 1.85, 1.85]} />;
      case 'crown':
        return <cylinderGeometry args={[1.25, 1.45, 0.42, 6, 1, true]} />;
      case 'helix':
        return <torusKnotGeometry args={[1.08, 0.08, 64, 8, 2, 3]} />;
      case 'orb':
        return <torusGeometry args={[1.32, 0.07, 16, 48]} />;
      case 'lens':
        return <torusGeometry args={[1.28, 0.05, 12, 6]} />;
      default:
        return <torusGeometry args={[1.35, 0.08, 16, 48]} />;
    }
  };

  return (
    <group ref={groupRef} position={position}>
      {/* Event Horizon Core */}
      <mesh
        material={horizonMaterial}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onFocusUniverse(franchise);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onEnterUniverse(franchise);
        }}
      >
        <circleGeometry args={[1.08, 48]} />
      </mesh>

      {/* Distinct Symbolic Portal Geometry */}
      <mesh ref={ringRef} scale={hovered || selected ? 1.09 : 1}>
        {renderOuterMotif()}
        <meshStandardMaterial
          color={franchise.theme.accent}
          emissive={franchise.theme.accent}
          emissiveIntensity={hovered || selected ? 1.4 : 0.65}
          wireframe={
            franchise.theme.portal.geometry === 'icosahedron' ||
            franchise.theme.portal.geometry === 'octahedron' ||
            franchise.theme.portal.geometry === 'tesseract'
          }
          roughness={0.25}
          metalness={0.75}
        />
      </mesh>

      {/* Orbiting Particle Halo */}
      <mesh rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[1.65, 0.018, 8, 48]} />
        <meshBasicMaterial
          color={franchise.theme.particle}
          transparent
          opacity={hovered || selected ? 0.85 : 0.35}
        />
      </mesh>
    </group>
  );
}
