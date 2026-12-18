'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface SliderProps {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  valueLabel?: string;
  className?: string;
}

export function Slider({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
  valueLabel,
  className,
}: SliderProps) {
  const id = React.useId();

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center justify-between text-sm">
        <label htmlFor={id} className="font-medium text-[#F3F4FF]">
          {label}
        </label>
        <span className="font-mono text-xs text-[#D4AF37]">{valueLabel ?? value}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-full bg-[#12143A] accent-[#D4AF37] cursor-pointer"
      />
    </div>
  );
}
