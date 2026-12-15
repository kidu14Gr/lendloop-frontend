'use client';

import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  /** Accessible name when there's no visible label tied to it. */
  'aria-label'?: string;
  'aria-describedby'?: string;
  'aria-labelledby'?: string;
  id?: string;
  className?: string;
}

/** On/off toggle with a springy knob. Keyboard: Space / Enter. */
export function Switch({
  checked,
  onCheckedChange,
  disabled,
  size = 'md',
  className,
  ...rest
}: SwitchProps) {
  const reduceMotion = useReducedMotion();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        'relative inline-flex shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 outline-none',
        'focus-visible:ring-4 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-40',
        size === 'md' ? 'h-7 w-12' : 'h-6 w-10',
        checked
          ? 'justify-end bg-primary shadow-[inset_0_1px_2px_rgb(0_0_0/0.15)]'
          : 'justify-start bg-muted-foreground/25',
        className,
      )}
      {...rest}
    >
      <motion.span
        layout
        transition={
          reduceMotion
            ? { duration: 0 }
            : { type: 'spring', stiffness: 600, damping: 32 }
        }
        className={cn(
          'block rounded-full bg-white shadow-md ring-1 ring-black/5',
          size === 'md' ? 'size-6' : 'size-5',
        )}
      />
    </button>
  );
}
