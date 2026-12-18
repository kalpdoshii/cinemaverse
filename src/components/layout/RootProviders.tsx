'use client';

import React from 'react';
import { MotionProvider } from '@/lib/a11y/MotionProvider';
import { AnnouncerProvider } from '@/lib/a11y/AnnouncerProvider';
import { TransitionProvider } from './TransitionProvider';
import { OrbitNav } from './OrbitNav';
import { ContextChip } from './ContextChip';
import { SettingsPanel } from './SettingsPanel';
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

  return (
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
        </TransitionProvider>
      </MotionProvider>
    </AnnouncerProvider>
  );
}
