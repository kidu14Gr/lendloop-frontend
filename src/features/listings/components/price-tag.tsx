'use client';

import { useLocale, useTranslations } from 'next-intl';
import { formatMoney } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Pricing } from '../types';

export function usePriceLabel() {
  const t = useTranslations('pricing');
  const locale = useLocale();
  return (pricing: Pricing) =>
    pricing.type === 'FREE'
      ? t('free')
      : t('per', {
          price: formatMoney(pricing.amountMinor, pricing.currency, locale),
          period: t(pricing.period),
        });
}

export function PriceTag({
  pricing,
  className,
}: {
  pricing: Pricing;
  className?: string;
}) {
  const label = usePriceLabel();
  return (
    <span
      className={cn(
        'font-bold',
        pricing.type === 'FREE' ? 'text-accent' : 'text-primary',
        className,
      )}
    >
      {label(pricing)}
    </span>
  );
}
