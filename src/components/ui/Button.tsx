'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'gold';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary:
        'cv-btn-accent',
      secondary:
        'cv-glass text-[#F3F4FF] hover:border-[var(--cv-u-accent)] hover:bg-[rgba(18,20,58,0.78)]',
      ghost:
        'bg-transparent text-[#F3F4FF] border border-transparent hover:border-white/15 hover:bg-white/5',
      gold:
        'bg-[rgba(212,175,55,0.14)] text-[#F3F4FF] border border-[#D4AF37]/60 hover:bg-[rgba(212,175,55,0.24)]',
    };

    const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
      sm: 'min-h-[38px] px-3.5 py-1.5 text-sm',
      md: 'min-h-[44px] px-5 py-2.5 text-base',
      lg: 'min-h-[50px] px-7 py-3 text-base tracking-wide',
    };

    return (
      <button
        ref={ref}
        type={type}
        data-magnetic="true"
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-200 cursor-pointer disabled:opacity-45 disabled:pointer-events-none select-none',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
