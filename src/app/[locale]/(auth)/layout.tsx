import { getTranslations } from 'next-intl/server';
import { GlowBackground } from '@/components/brand/glow-background';
import { TibebBand } from '@/components/brand/tibeb-band';
import { SiteHeader } from '@/components/layout/site-header';

/** Sign-in / sign-up: brand panel beside the Clerk form (form only on phones). */
export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations('auth');
  return (
    <>
      <SiteHeader />
      <main className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-7xl lg:grid-cols-2">
        <section className="relative isolate hidden flex-col justify-end overflow-hidden p-12 lg:flex">
          <GlowBackground />
          <div className="space-y-4">
            <h1 className="max-w-md text-4xl font-bold tracking-tight text-balance">
              {t('panelTitle')}
            </h1>
            <p className="max-w-sm text-lg text-muted-foreground">
              {t('panelBody')}
            </p>
          </div>
          <TibebBand className="mt-10 opacity-80" />
        </section>
        <section className="flex flex-col items-center justify-center gap-4 px-4 py-10 sm:py-16">
          {children}
          <p className="max-w-sm text-center text-xs text-muted-foreground">
            {t('note')}
          </p>
        </section>
      </main>
    </>
  );
}
