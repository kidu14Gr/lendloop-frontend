import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { GlowBackground } from '@/components/brand/glow-background';
import { Reveal } from '@/components/motion/reveal';
import { WordReveal } from '@/components/motion/word-reveal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { hasSession } from '@/lib/auth/server';
import { Orbit } from './orbit';

export async function Hero() {
  const t = await getTranslations('landing');
  const signedIn = await hasSession();
  const highlight = t.raw('highlight') as string[];
  const trustLine = t.raw('trustLine') as string[];

  return (
    <section className="relative isolate overflow-hidden">
      <GlowBackground />
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-12 pb-16 sm:px-6 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:pt-20 lg:pb-24">
        <div className="text-center lg:text-left">
          <Reveal>
            <Badge variant="accent" className="mb-6 px-3 py-1 text-sm">
              <span className="size-1.5 rounded-full bg-accent" />
              {t('eyebrow')}
            </Badge>
          </Reveal>
          <h1 className="text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-6xl lg:text-7xl">
            <WordReveal
              text={t('headline')}
              highlight={highlight}
              delay={0.1}
            />
          </h1>
          <Reveal delay={0.35}>
            <p className="mx-auto mt-6 max-w-xl text-base text-pretty text-muted-foreground sm:text-lg lg:mx-0">
              {t('subheadline')}
            </p>
          </Reveal>
          <Reveal delay={0.5}>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              {!signedIn && (
                <Button asChild size="lg" className="group w-full sm:w-auto">
                  <Link href="/sign-up">
                    {t('cta')}
                    <ArrowRight className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
              )}
              {signedIn && (
                <Button asChild size="lg" className="group w-full sm:w-auto">
                  <Link href="/rentals">
                    {t('openApp')}
                    <ArrowRight className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
              )}
              <Button
                asChild
                size="lg"
                variant="outline"
                className="w-full sm:w-auto"
              >
                <a href="#how">{t('ctaSecondary')}</a>
              </Button>
            </div>
          </Reveal>
          <Reveal delay={0.65}>
            <ul className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground lg:justify-start">
              {trustLine.map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Check className="size-4 text-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.2} direction="none" className="pt-10 sm:pt-6 lg:pt-0">
          <Orbit />
        </Reveal>
      </div>
      <a
        href="#tabs"
        className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground lg:flex"
      >
        {t('scrollHint')}
        <ChevronDown className="size-4 animate-bounce motion-reduce:animate-none" />
      </a>
    </section>
  );
}
