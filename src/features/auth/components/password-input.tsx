'use client';

import { Check, Eye, EyeOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const COMMON =
  /^(password|12345678|123456789|qwerty|iloveyou|ethiopia|lendloop)/i;

/** 0–4, a quick client-side estimate (the API enforces the real rules). */
export function passwordScore(value: string): number {
  if (value.length < 8 || COMMON.test(value)) return value.length ? 1 : 0;
  let score = 1;
  if (value.length >= 12) score++;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
  if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score++;
  return Math.min(4, score);
}

const COLORS = [
  'bg-muted',
  'bg-destructive',
  'bg-amber-500',
  'bg-accent',
  'bg-accent',
];

/** Password field with show/hide and an optional strength meter. */
export function PasswordInput({
  showStrength = false,
  className,
  ...props
}: React.ComponentProps<'input'> & { showStrength?: boolean }) {
  const t = useTranslations('auth.password');
  const [visible, setVisible] = useState(false);
  const meterId = useId();
  const value = String(props.value ?? '');
  const score = passwordScore(value);

  return (
    <div className="space-y-2">
      <div className="relative">
        <Input
          {...props}
          type={visible ? 'text' : 'password'}
          className={cn('pr-12', className)}
          aria-describedby={showStrength ? meterId : props['aria-describedby']}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? t('hide') : t('show')}
          className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {showStrength && value.length > 0 && (
        <div id={meterId} className="space-y-1.5" aria-live="polite">
          <div className="flex gap-1.5">
            {[1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={cn(
                  'h-1.5 flex-1 rounded-full transition-colors duration-300',
                  i <= score ? COLORS[score] : 'bg-muted',
                )}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-1 text-muted-foreground">
              <Check
                className={cn(
                  'size-3.5',
                  value.length >= 8 ? 'text-accent' : 'opacity-40',
                )}
              />
              {t('minLength')}
            </span>
            <span
              className={cn(
                'font-medium',
                score <= 1
                  ? 'text-destructive'
                  : score === 2
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-accent',
              )}
            >
              {t(`strength.${score}`)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
