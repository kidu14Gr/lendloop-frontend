import { useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { SiteHeader } from '@/components/layout/site-header';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';

/** Public landing page. Phase 2 turns this into the full animated experience. */
export default function LandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations('landing');

  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-4xl flex-col items-center gap-6 px-6 py-28 text-center">
        <h1 className="text-5xl font-bold tracking-tight text-balance sm:text-6xl">{t('headline')}</h1>
        <p className="max-w-xl text-lg text-pretty text-muted-foreground">{t('subheadline')}</p>
        <Button asChild size="lg">
          <Link href="/rentals">{t('cta')}</Link>
        </Button>
      </main>
    </>
  );
}
