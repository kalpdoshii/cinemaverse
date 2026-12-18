'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import particleVert from '@/shaders/particle.vert.glsl';
import particleFrag from '@/shaders/particle.frag.glsl';
import { qualityManager } from '@/lib/quality/qualityManager';
import { useMotionPreferences } from '@/lib/a11y/MotionProvider';

export interface ParticleFieldProps {
  color?: string;
  accent?: string;
  spread?: number;
  countOverride?: number;
  audioLevelRef?: React.MutableRefObject<number>;
}

function seededRandom(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function ParticleField({
  color = '#9EA3C7',
  accent = '#2D6BFF',
  spread = 26,
  countOverride,
  audioLevelRef,
}: ParticleFieldProps) {
  const { reducedMotion } = useMotionPreferences();
  const { gl } = useThree();
  const [count, setCount] = useState<number>(
    () => countOverride ?? qualityManager.getConfig().particleCount
  );

  useEffect(() => {
    if (countOverride) return;
    return qualityManager.subscribe((cfg) => setCount(cfg.particleCount));
  }, [countOverride]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const r1 = seededRandom(i * 3 + 1);
      const r2 = seededRandom(i * 3 + 2);
      const r3 = seededRandom(i * 3 + 3);
      positions[i * 3] = (r1 - 0.5) * spread;
      positions[i * 3 + 1] = (r2 - 0.5) * (spread * 0.65);
      positions[i * 3 + 2] = (r3 - 0.5) * 18 - 4;
      scales[i] = 0.5 + seededRandom(i + 17) * 1.8;
      phases[i] = seededRandom(i + 31) * Math.PI * 2;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return geo;
  }, [count, spread]);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: particleVert,
      fragmentShader: particleFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
        uSize: { value: 2.8 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uAudio: { value: 0 },
        uReducedMotion: { value: reducedMotion ? 1 : 0 },
        uColor: { value: new THREE.Color(color) },
        uAccent: { value: new THREE.Color(accent) },
      },
    });
  }, [accent, color, gl, reducedMotion]);

  const matRef = useRef<THREE.ShaderMaterial>(material);

  useEffect(() => {
    matRef.current = material;
    return () => {
      material.dispose();
    };
  }, [material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    const mat = matRef.current;
    if (!mat) return;
    mat.uniforms.uTime!.value = state.clock.elapsedTime;
    mat.uniforms.uPointer!.value.lerp(state.pointer, 0.08);
    mat.uniforms.uAudio!.value = audioLevelRef?.current ?? 0;
    mat.uniforms.uReducedMotion!.value = reducedMotion ? 1 : 0;
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
