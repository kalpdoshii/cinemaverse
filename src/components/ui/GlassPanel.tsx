import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  strong?: boolean;
  goldTop?: boolean;
}

export function GlassPanel({
  className,
  strong = false,
  goldTop = false,
  children,
  ...props
}: GlassPanelProps) {
  return (
    <div
      className={cn(
        'relative rounded-2xl overflow-hidden',
        strong ? 'cv-glass-strong' : 'cv-glass',
        className
      )}
      {...props}
    >
      {goldTop && <div className="cv-hairline-gold w-full" aria-hidden="true" />}
      {children}
    </div>
  );
}
