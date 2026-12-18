'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface TabItem {
  id: string;
  label: string;
}

export interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  className?: string;
}

export function Tabs({ items, activeId, onChange, ariaLabel, className }: TabsProps) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn('inline-flex flex-wrap gap-1.5 rounded-full cv-glass p-1.5', className)}
    >
      {items.map((item) => {
        const selected = item.id === activeId;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={selected}
            onClick={() => onChange(item.id)}
            className={cn(
              'min-h-[40px] px-4 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer',
              selected
                ? 'cv-btn-accent'
                : 'text-[#9EA3C7] hover:text-[#F3F4FF]'
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
