'use client';

import React, { useSyncExternalStore } from 'react';
import { qualityManager, type QualityConfig } from '@/lib/quality/qualityManager';

function subscribeDebugFlag(cb: () => void) {
  window.addEventListener('popstate', cb);
  return () => window.removeEventListener('popstate', cb);
}

function getDebugSnapshot() {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('debug') === '1';
}

export function DebugPerfHud() {
  const enabled = useSyncExternalStore(
    subscribeDebugFlag,
    getDebugSnapshot,
    () => false
  );

  const [cfg, setCfg] = React.useState<QualityConfig>(() => qualityManager.getConfig());
  const [heapMb, setHeapMb] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (!enabled) return;
    const unsub = qualityManager.subscribe(setCfg);
    const id = window.setInterval(() => {
      setCfg(qualityManager.getConfig());
      const perf = performance as Performance & { memory?: { usedJSHeapSize: number } };
      if (perf.memory) {
        setHeapMb(Math.round(perf.memory.usedJSHeapSize / 1048576));
      }
    }, 500);
    return () => {
      unsub();
      window.clearInterval(id);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <aside
      aria-label="Performance Debug Overlay"
      className="fixed bottom-4 left-4 z-[95] rounded-xl bg-[#030308]/90 border border-[#D4AF37]/50 px-3.5 py-2.5 font-mono text-[11px] text-[#F3F4FF] space-y-0.5 shadow-xl"
    >
      <p className="text-[#D4AF37]">DEBUG PERF HUD (?debug=1)</p>
      <p>Tier: {cfg.tier.toUpperCase()} · Particles: {cfg.particleCount}</p>
      <p>FPS: ~{cfg.fps} · DPR Cap: {cfg.dprCap}</p>
      <p>JS Heap: {heapMb !== null ? `${heapMb} MB` : 'n/a'}</p>
    </aside>
  );
}
