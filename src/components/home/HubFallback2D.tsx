'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Franchise } from '@/data/schema';
import { cn } from '@/lib/utils/cn';

export interface HubFallback2DProps {
  franchises: Franchise[];
  selectedSlug: string;
  onFocusUniverse: (franchise: Franchise) => void;
  onEnterUniverse: (franchise: Franchise) => void;
}

export function HubFallback2D({
  franchises,
  selectedSlug,
  onFocusUniverse,
  onEnterUniverse,
}: HubFallback2DProps) {
  return (
    <div
      className="relative w-full h-full flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_42%,rgba(45,107,255,0.22),#0A0B1E_52%,#030308_100%)] px-4"
      aria-label="2D Celestial Constellation Observatory"
    >
      {/* Orbital SVG Rings */}
      <svg
        viewBox="0 0 800 500"
        className="absolute inset-0 w-full h-full opacity-40 pointer-events-none"
        aria-hidden="true"
      >
        <ellipse cx="400" cy="250" rx="310" ry="165" fill="none" stroke="#2D6BFF" strokeWidth="1" strokeDasharray="4 6" />
        <ellipse cx="400" cy="250" rx="210" ry="110" fill="none" stroke="#8B4DFF" strokeWidth="1" />
        <circle cx="400" cy="250" r="44" fill="none" stroke="#D4AF37" strokeWidth="1.2" />
      </svg>

      {/* Accessible Interactive Orbital Nodes */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-3xl w-full">
        {franchises.map((f) => {
          const isSelected = f.slug === selectedSlug;
          return (
            <button
              key={f.slug}
              type="button"
              onMouseEnter={() => onFocusUniverse(f)}
              onFocus={() => onFocusUniverse(f)}
              onClick={() => onEnterUniverse(f)}
              className={cn(
                'min-h-[76px] p-3.5 rounded-2xl cv-glass text-left transition-all cursor-pointer flex flex-col justify-between gap-1 border',
                isSelected
                  ? 'border-[#D4AF37] bg-[rgba(18,20,58,0.86)] shadow-[0_0_24px_-6px_var(--cv-u-accent)]'
                  : 'border-white/15 hover:border-white/35'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: f.theme.accent }}
                  aria-hidden="true"
                />
                <ArrowUpRight className="w-4 h-4 text-[#9EA3C7]" aria-hidden="true" />
              </div>
              <p className="font-display text-sm sm:text-base text-[#F3F4FF] leading-tight">
                {f.name}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
