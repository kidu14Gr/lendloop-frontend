'use client';

import { Languages } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { usePathname, useRouter } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';

/** EN ⇄ አማ toggle in the header. Keeps the current page; the choice is remembered. */
export function LanguageToggle() {
  const t = useTranslations('language');
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const next: AppLocale = locale === 'en' ? 'am' : 'en';

  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={t('label')}
      disabled={pending}
      onClick={() => startTransition(() => router.replace(pathname, { locale: next }))}
    >
      <Languages />
      <span lang={next}>{t('switchTo')}</span>
    </Button>
  );
}
