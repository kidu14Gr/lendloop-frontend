import { ArrowRight, Check, HandHeart, Wrench } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Stagger, StaggerItem } from '@/components/motion/reveal';
import { Badge } from '@/components/ui/badge';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { SectionHeading } from './section-heading';

function RentalMock({ t }: { t: (key: string) => string }) {
  return (
    <div className="rounded-xl border bg-background p-3 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="grid size-14 shrink-0 place-items-center rounded-lg bg-primary/12 text-primary">
          <Wrench className="size-6" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{t('rentals.mock.title')}</p>
          <p className="truncate text-xs text-muted-foreground">
            {t('rentals.mock.owner')}
          </p>
        </div>
        <p className="shrink-0 text-sm font-bold text-primary">
          {t('rentals.mock.price')}
        </p>
      </div>
      <Badge variant="accent" className="mt-3">
        <span className="size-1.5 rounded-full bg-accent" />
        {t('rentals.mock.status')}
      </Badge>
    </div>
  );
}

function ShareMock({ t }: { t: (key: string) => string }) {
  return (
    <div className="space-y-2 rounded-xl border bg-background p-3 shadow-sm">
      <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-sm bg-muted px-3 py-2 text-sm">
        {t('share.mock.ask')}
      </p>
      <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-accent px-3 py-2 text-sm text-accent-foreground">
        {t('share.mock.reply')}
      </p>
      <p className="text-right text-xs text-muted-foreground">
        — {t('share.mock.name')}
      </p>
    </div>
  );
}

export async function TabsShowcase() {
  const t = await getTranslations('landing.tabs');
  const cards = [
    {
      key: 'rentals',
      href: '/rentals',
      icon: Wrench,
      tone: 'primary',
      Mock: RentalMock,
    },
    {
      key: 'share',
      href: '/share',
      icon: HandHeart,
      tone: 'accent',
      Mock: ShareMock,
    },
  ] as const;

  return (
    <section
      id="tabs"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28"
    >
      <SectionHeading eyebrow={t('eyebrow')} title={t('title')} />
      <Stagger className="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-2">
        {cards.map(({ key, href, icon: Icon, tone, Mock }) => (
          <StaggerItem key={key} className="h-full">
            <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-card p-6 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl sm:p-8">
              <div
                aria-hidden
                className={cn(
                  'absolute -top-24 -right-24 size-64 rounded-full opacity-60 blur-3xl transition-opacity duration-500 group-hover:opacity-100',
                  tone === 'primary' ? 'bg-primary/20' : 'bg-accent/20',
                )}
              />
              <div
                className={cn(
                  'relative grid size-12 place-items-center rounded-2xl',
                  tone === 'primary'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-accent text-accent-foreground',
                )}
              >
                <Icon className="size-6" />
              </div>
              <h3 className="relative mt-5 text-2xl font-bold sm:text-3xl">
                {t(`${key}.title`)}
              </h3>
              <p className="relative mt-2 text-muted-foreground">
                {t(`${key}.body`)}
              </p>
              <ul className="relative mt-5 space-y-2.5">
                {(t.raw(`${key}.points`) as string[]).map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-sm sm:text-base"
                  >
                    <Check
                      className={cn(
                        'mt-0.5 size-5 shrink-0',
                        tone === 'primary' ? 'text-primary' : 'text-accent',
                      )}
                    />
                    {point}
                  </li>
                ))}
              </ul>
              <div className="relative mt-6 transition-transform duration-500 group-hover:scale-[1.02]">
                <Mock t={(k) => t(k)} />
              </div>
              <Link
                href={href}
                className={cn(
                  'relative mt-6 inline-flex items-center gap-1.5 self-start font-semibold',
                  tone === 'primary' ? 'text-primary' : 'text-accent',
                )}
              >
                {t(`${key}.cta`)}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </article>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
