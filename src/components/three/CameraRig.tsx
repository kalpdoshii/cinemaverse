'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useMotionPreferences } from '@/lib/a11y/MotionProvider';

export interface CameraRigProps {
  basePosition?: [number, number, number];
  lookAt?: [number, number, number];
  parallaxStrength?: number;
  targetFov?: number;
}

export function CameraRig({
  basePosition = [0, 0, 14],
  lookAt = [0, 0, 0],
  parallaxStrength = 0.45,
  targetFov = 50,
}: CameraRigProps) {
  const { reducedMotion } = useMotionPreferences();
  const { camera } = useThree();
  const cameraRef = useRef<THREE.Camera>(camera);
  const targetVec = useRef(new THREE.Vector3(...basePosition));
  const lookVec = useRef(new THREE.Vector3(...lookAt));

  useEffect(() => {
    cameraRef.current = camera;
  }, [camera]);

  useFrame((state, delta) => {
    const cam = cameraRef.current;
    if (!cam) return;

    const step = 1 - Math.exp(-delta * 4.5);
    const maxOffset = 0.55; // Keeps camera parallax well within ±0.6 rad

    targetVec.current.set(...basePosition);
    lookVec.current.set(...lookAt);

    if (!reducedMotion) {
      targetVec.current.x += THREE.MathUtils.clamp(
        state.pointer.x * parallaxStrength * 2.2,
        -maxOffset * 3,
        maxOffset * 3
      );
      targetVec.current.y += THREE.MathUtils.clamp(
        state.pointer.y * parallaxStrength * 1.4,
        -maxOffset * 2,
        maxOffset * 2
      );
    }

    cam.position.lerp(targetVec.current, reducedMotion ? 1 : step);
    cam.lookAt(lookVec.current);

    if (cam instanceof THREE.PerspectiveCamera && Math.abs(cam.fov - targetFov) > 0.05) {
      cam.fov = THREE.MathUtils.lerp(cam.fov, targetFov, reducedMotion ? 1 : step);
      cam.updateProjectionMatrix();
    }
  });

  return null;
}
