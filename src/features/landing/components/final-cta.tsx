import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Reveal } from '@/components/motion/reveal';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { hasSession } from '@/lib/auth/server';

export async function FinalCta() {
  const t = await getTranslations('landing');
  const signedIn = await hasSession();
  return (
    <section className="px-4 pb-20 sm:px-6 lg:pb-28">
      <Reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-primary-foreground sm:px-12 sm:py-20">
        <div
          aria-hidden
          className="absolute -top-20 -left-20 size-72 rounded-full bg-accent/40 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -right-16 -bottom-24 size-72 rounded-full bg-white/15 blur-3xl"
        />
        <h2 className="relative text-3xl font-bold tracking-tight text-balance sm:text-5xl">
          {t('final.title')}
        </h2>
        <p className="relative mx-auto mt-4 max-w-xl text-lg opacity-90">
          {t('final.body')}
        </p>
        <div className="relative mt-8 flex justify-center">
          {!signedIn && (
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="group w-full sm:w-auto"
            >
              <Link href="/sign-up">
                {t('final.cta')}
                <ArrowRight className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          )}
          {signedIn && (
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="group w-full sm:w-auto"
            >
              <Link href="/rentals">
                {t('openApp')}
                <ArrowRight className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          )}
        </div>
      </Reveal>
    </section>
  );
}
