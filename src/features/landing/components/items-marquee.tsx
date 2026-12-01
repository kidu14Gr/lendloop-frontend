import { getTranslations } from 'next-intl/server';
import { Marquee } from '@/components/motion/marquee';
import { Reveal } from '@/components/motion/reveal';

export async function ItemsMarquee() {
  const t = await getTranslations('landing.marquee');
  const items = t.raw('items') as string[];
  const half = Math.ceil(items.length / 2);
  const rows = [items.slice(0, half), items.slice(half)];

  return (
    <section className="overflow-hidden py-20 lg:py-24">
      <Reveal>
        <h2 className="mb-10 px-4 text-center text-2xl font-bold tracking-tight sm:text-3xl">
          {t('title')}
        </h2>
      </Reveal>
      <div className="space-y-4">
        {rows.map((row, i) => (
          <Marquee
            key={i}
            reverse={i === 1}
            durationSeconds={i === 0 ? 45 : 55}
          >
            {row.map((item) => (
              <span
                key={item}
                className="rounded-full border bg-card px-5 py-2.5 text-base font-medium whitespace-nowrap shadow-sm sm:text-lg"
              >
                {item}
              </span>
            ))}
          </Marquee>
        ))}
      </div>
    </section>
  );
}
