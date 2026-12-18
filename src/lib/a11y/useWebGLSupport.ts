'use client';

import { useState, useSyncExternalStore } from 'react';

export interface WebGLSupportState {
  supported: boolean;
  checked: boolean;
  contextLost: boolean;
  reason?: string;
}

let cachedSupport: { supported: boolean; reason?: string } | null = null;

export function detectWebGL2(): { supported: boolean; reason?: string } {
  if (typeof window === 'undefined') {
    return { supported: true };
  }
  if (cachedSupport) return cachedSupport;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', {
      powerPreference: 'default',
      failIfMajorPerformanceCaveat: false,
    });
    if (!gl) {
      cachedSupport = { supported: false, reason: 'WebGL2 context unavailable' };
      return cachedSupport;
    }
    cachedSupport = { supported: true };
    return cachedSupport;
  } catch {
    cachedSupport = { supported: false, reason: 'WebGL2 initialization threw an error' };
    return cachedSupport;
  }
}

const emptySubscribe = () => () => {};

export function useWebGLSupport(): WebGLSupportState & {
  markContextLost: () => void;
  markContextRestored: () => void;
} {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [contextLost, setContextLost] = useState(false);

  const support = isClient ? detectWebGL2() : { supported: false };

  return {
    supported: support.supported,
    checked: isClient,
    contextLost,
    reason: contextLost ? 'WebGL context lost' : support.reason,
    markContextLost: () => setContextLost(true),
    markContextRestored: () => setContextLost(false),
  };
}
