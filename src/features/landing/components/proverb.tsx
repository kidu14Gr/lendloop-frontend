import { getLocale, getTranslations } from 'next-intl/server';
import { TibebBand } from '@/components/brand/tibeb-band';
import { Reveal } from '@/components/motion/reveal';

/** "A neighbor nearby is better than a relative far away", framed by a tibeb band. */
export async function Proverb() {
  const t = await getTranslations('landing.proverb');
  const locale = await getLocale();
  return (
    <section className="py-16 lg:py-20">
      <TibebBand />
      <Reveal className="mx-auto max-w-4xl px-4 py-14 text-center sm:py-20">
        <p
          lang="am"
          className="text-3xl leading-snug font-bold text-balance sm:text-5xl"
        >
          {t('text')}
        </p>
        {locale !== 'am' && (
          <p className="mt-5 text-lg text-muted-foreground italic">
            {t('translation')}
          </p>
        )}
        <p className="mt-3 text-sm tracking-wider text-primary uppercase">
          {t('source')}
        </p>
      </Reveal>
      <TibebBand className="rotate-180" />
    </section>
  );
}
