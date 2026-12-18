'use client';

import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import beamVert from '@/shaders/beam.vert.glsl';
import beamFrag from '@/shaders/beam.frag.glsl';

export interface VolumetricBeamProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
  opacity?: number;
  scale?: [number, number, number];
}

export function VolumetricBeam({
  position = [0, 3, -2],
  rotation = [0, 0, 0.15],
  color = '#2D6BFF',
  opacity = 0.18,
  scale = [2.6, 8, 2.6],
}: VolumetricBeamProps) {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: beamVert,
      fragmentShader: beamFrag,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uOpacity: { value: opacity },
      },
    });
  }, [color, opacity]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  return (
    <mesh position={position} rotation={rotation} scale={scale} material={material}>
      <coneGeometry args={[1, 2, 24, 1, true]} />
    </mesh>
  );
}
