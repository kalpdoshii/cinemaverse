'use client';

import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionProvider } from '@/lib/a11y/MotionProvider';
import { AnnouncerProvider } from '@/lib/a11y/AnnouncerProvider';
import { TransitionProvider } from './TransitionProvider';
import { OrbitNav } from './OrbitNav';
import { ContextChip } from './ContextChip';
import { SettingsPanel } from './SettingsPanel';
import { CommandPalette } from './CommandPalette';
import { DebugPerfHud } from './DebugPerfHud';
import { MagneticCursor } from '@/components/ui/MagneticCursor';
import { SecretListener } from '@/components/secrets/SecretListener';
import { useCinemaverseStore } from '@/store/useCinemaverseStore';

export function RootProviders({
  children,
  isMockMode,
}: {
  children: React.ReactNode;
  isMockMode: boolean;
}) {
  const grainEnabled = useCinemaverseStore((s) => s.grainEnabled);
  const commandPaletteOpen = useCinemaverseStore((s) => s.commandPaletteOpen);
  const setCommandPaletteOpen = useCinemaverseStore((s) => s.setCommandPaletteOpen);

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 5,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!useCinemaverseStore.getState().commandPaletteOpen);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    if (
      process.env.NODE_ENV === 'production' &&
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator
    ) {
      void navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setCommandPaletteOpen]);

  return (
    <QueryClientProvider client={queryClient}>
      <AnnouncerProvider>
        <MotionProvider>
          <TransitionProvider>
            <a href="#main-content" className="cv-skip-link">
              Skip to main content
            </a>
            <ContextChip isMockMode={isMockMode} />
            <SecretListener />
            <MagneticCursor />
            {grainEnabled && <div className="cv-grain" aria-hidden="true" />}
            <div className="cv-vignette" aria-hidden="true" />
            <div className="relative z-10 min-h-[100dvh] flex flex-col">
              <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
                {children}
              </main>
            </div>
            <OrbitNav />
            <SettingsPanel />
            <CommandPalette
              open={commandPaletteOpen}
              onClose={() => setCommandPaletteOpen(false)}
            />
            <DebugPerfHud />
          </TransitionProvider>
        </MotionProvider>
      </AnnouncerProvider>
    </QueryClientProvider>
  );
}
