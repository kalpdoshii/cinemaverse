'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { qualityManager, type QualityConfig } from '@/lib/quality/qualityManager';
import { useWebGLSupport } from '@/lib/a11y/useWebGLSupport';
import { useMotionPreferences } from '@/lib/a11y/MotionProvider';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';

function QualityTelemetry({ onAudioLevel }: { onAudioLevel?: (level: number) => void }) {
  const soundEnabled = useCinemaverseStore((s) => s.soundEnabled);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  useEffect(() => {
    if (!soundEnabled || typeof window === 'undefined') {
      if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
        void audioCtxRef.current.suspend();
      }
      onAudioLevel?.(0);
      return;
    }

    try {
      if (!audioCtxRef.current) {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new Ctx();
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        const analyser = ctx.createAnalyser();

        osc1.type = 'sine';
        osc1.frequency.value = 55; // Warm A1 sub-bass hum
        osc2.type = 'triangle';
        osc2.frequency.value = 110.2;
        gain.gain.value = 0.035;
        analyser.fftSize = 64;

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(analyser);
        analyser.connect(ctx.destination);

        osc1.start();
        osc2.start();

        audioCtxRef.current = ctx;
        analyserRef.current = analyser;
        dataRef.current = new Uint8Array(analyser.frequencyBinCount);
      } else if (audioCtxRef.current.state === 'suspended') {
        void audioCtxRef.current.resume();
      }
    } catch {
      // Ignore WebAudio autoplay restrictions gracefully
    }

    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
        void audioCtxRef.current.suspend();
      }
    };
  }, [soundEnabled, onAudioLevel]);

  useFrame((_, delta) => {
    qualityManager.recordFrameDelta(delta);
    if (soundEnabled && analyserRef.current && dataRef.current && onAudioLevel) {
      analyserRef.current.getByteFrequencyData(dataRef.current);
      let sum = 0;
      for (let i = 0; i < dataRef.current.length; i++) {
        sum += dataRef.current[i] ?? 0;
      }
      onAudioLevel(sum / (dataRef.current.length * 255));
    }
  });

  return null;
}

export interface CanvasRootProps {
  children: React.ReactNode;
  fallback: React.ReactNode;
  ariaLabel: string;
  className?: string;
  cameraPosition?: [number, number, number];
  fov?: number;
  onAudioLevel?: (level: number) => void;
}

export function CanvasRoot({
  children,
  fallback,
  ariaLabel,
  className = 'w-full h-full',
  cameraPosition = [0, 0, 14],
  fov = 50,
  onAudioLevel,
}: CanvasRootProps) {
  const { supported, checked, contextLost, markContextLost, markContextRestored } =
    useWebGLSupport();
  const { reducedMotion } = useMotionPreferences();
  const [quality, setQuality] = useState<QualityConfig>(() => qualityManager.getConfig());
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const unsub = qualityManager.subscribe(setQuality);
    const onResize = () => qualityManager.setIsMobile(window.innerWidth < 768);
    const onVis = () => setTabHidden(document.visibilityState === 'hidden');

    onResize();
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);

    return () => {
      unsub();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  if (!checked || !supported || contextLost) {
    return <>{fallback}</>;
  }

  return (
    <ErrorBoundary fallbackRender={fallback}>
      <div className={className} role="img" aria-label={ariaLabel}>
        <Canvas
          dpr={[1, quality.dprCap]}
          frameloop={tabHidden || reducedMotion ? 'demand' : 'always'}
          camera={{ position: cameraPosition, fov, near: 0.1, far: 160 }}
          gl={{
            antialias: quality.tier !== 'low',
            powerPreference: 'high-performance',
            alpha: true,
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            try {
              const ctx = gl.getContext();
              const dbg = ctx.getExtension('WEBGL_debug_renderer_info');
              if (dbg) {
                const renderer = String(ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? '');
                if (/swiftshader|llvmpipe|software/i.test(renderer)) {
                  qualityManager.setMode('low');
                }
              }
            } catch {
              // Ignore debug extension lookup errors
            }
            const handleLost = (e: Event) => {
              e.preventDefault();
              markContextLost();
            };
            const handleRestored = () => {
              markContextRestored();
            };
            canvas.addEventListener('webglcontextlost', handleLost);
            canvas.addEventListener('webglcontextrestored', handleRestored);
          }}
        >
          <QualityTelemetry onAudioLevel={onAudioLevel} />
          {children}
        </Canvas>
      </div>
    </ErrorBoundary>
  );
}
