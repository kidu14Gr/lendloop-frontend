'use client';

import { useRef } from 'react';
import { cn } from '@/lib/utils';

const LENGTH = 6;

/**
 * Six boxes for the verification code: auto-advance, backspace goes back,
 * pasting fills all boxes, and the phone keyboard suggests SMS codes.
 */
export function OtpInput({
  value,
  onChange,
  onComplete,
  disabled,
  invalid,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (code: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  label: string;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: LENGTH }, (_, i) => value[i] ?? '');

  function update(next: string) {
    const clean = next.replace(/\D/g, '').slice(0, LENGTH);
    onChange(clean);
    if (clean.length === LENGTH) onComplete?.(clean);
    refs.current[Math.min(clean.length, LENGTH - 1)]?.focus();
  }

  return (
    <div
      className="flex justify-between gap-2 sm:gap-3"
      role="group"
      aria-label={label}
    >
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={digit}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`${label} ${i + 1}`}
          aria-invalid={invalid || undefined}
          maxLength={LENGTH}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const typed = e.target.value.replace(/\D/g, '');
            if (!typed) return;
            // Typing one digit, or a whole code pasted/auto-filled into one box.
            update(
              typed.length > 1
                ? typed
                : value.slice(0, i) + typed + value.slice(i + 1),
            );
          }}
          onKeyDown={(e) => {
            if (e.key === 'Backspace') {
              e.preventDefault();
              const at = digit ? i : Math.max(0, i - 1);
              onChange(value.slice(0, at) + value.slice(at + 1));
              refs.current[at]?.focus();
            } else if (e.key === 'ArrowLeft')
              refs.current[Math.max(0, i - 1)]?.focus();
            else if (e.key === 'ArrowRight')
              refs.current[Math.min(LENGTH - 1, i + 1)]?.focus();
          }}
          onPaste={(e) => {
            e.preventDefault();
            update(e.clipboardData.getData('text'));
          }}
          className={cn(
            'aspect-square w-full min-w-0 rounded-xl border-2 bg-background text-center text-2xl font-bold tabular-nums transition-all outline-none sm:text-3xl',
            'focus:scale-105 focus:border-primary focus:ring-4 focus:ring-primary/20',
            digit ? 'border-primary/50' : 'border-input',
            invalid && 'animate-[shake_0.35s] border-destructive',
          )}
        />
      ))}
    </div>
  );
}
