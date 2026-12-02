'use client';

import { Mail, Phone } from 'lucide-react';
import { motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

export type AuthMethod = 'email' | 'phone';

/** Email | Phone switch with a sliding highlight. */
export function MethodToggle({
  value,
  onChange,
}: {
  value: AuthMethod;
  onChange: (m: AuthMethod) => void;
}) {
  const t = useTranslations('auth');
  return (
    <div
      role="tablist"
      aria-label={t('methodLabel')}
      className="grid grid-cols-2 rounded-full bg-muted p-1"
    >
      {(['email', 'phone'] as const).map((method) => {
        const active = method === value;
        const Icon = method === 'email' ? Mail : Phone;
        return (
          <button
            key={method}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(method)}
            className={cn(
              'relative flex items-center justify-center gap-2 rounded-full py-2 text-sm font-medium transition-colors',
              active
                ? 'text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {active && (
              <motion.span
                layoutId="auth-method"
                className="absolute inset-0 rounded-full bg-background shadow-sm"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }}
              />
            )}
            <Icon className="relative size-4" />
            <span className="relative">{t(method)}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Phone field with the Ethiopian prefix shown (any format is accepted). */
export function PhoneField(props: React.ComponentProps<'input'>) {
  return (
    <div className="flex h-11 items-center overflow-hidden rounded-lg border border-input bg-background shadow-xs transition-[box-shadow] focus-within:border-ring focus-within:ring-4 focus-within:ring-ring/20">
      <span className="flex h-full items-center gap-1.5 border-r bg-muted/60 px-3 text-sm font-medium text-muted-foreground">
        <span aria-hidden>🇪🇹</span>+251
      </span>
      <input
        {...props}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        className="h-full min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground md:text-sm"
      />
    </div>
  );
}
