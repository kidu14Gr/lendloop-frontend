'use client';

import { motion } from 'motion/react';
import { useId } from 'react';
import { cn } from '@/lib/utils';

/** Pill tabs with a sliding highlight (filters, sub-tabs). Scrolls sideways on small screens. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
  label,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; count?: number }[];
  className?: string;
  label: string;
}) {
  const id = useId();
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn('-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0', className)}
    >
      <div className="inline-flex min-w-max items-center gap-1 rounded-full bg-muted p-1">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(option.value)}
              className={cn(
                'relative rounded-full px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-colors',
                active
                  ? 'text-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {active && (
                <motion.span
                  layoutId={`seg-${id}`}
                  className="absolute inset-0 rounded-full bg-background shadow-sm"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }}
                />
              )}
              <span className="relative flex items-center gap-1.5">
                {option.label}
                {option.count !== undefined && option.count > 0 && (
                  <span className="rounded-full bg-primary px-1.5 text-[10px] leading-4 font-bold text-primary-foreground">
                    {option.count}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
