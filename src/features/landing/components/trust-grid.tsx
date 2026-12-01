import {
  Flag,
  Languages,
  MessageCircle,
  ShieldCheck,
  Star,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Stagger, StaggerItem } from '@/components/motion/reveal';
import { SectionHeading } from './section-heading';

const ICONS: LucideIcon[] = [
  ShieldCheck,
  Star,
  MessageCircle,
  Wallet,
  Flag,
  Languages,
];

export async function TrustGrid() {
  const t = await getTranslations('landing.trust');
  const items = t.raw('items') as { title: string; body: string }[];
  return (
    <section
      id="trust"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28"
    >
      <SectionHeading eyebrow={t('eyebrow')} title={t('title')} />
      <Stagger className="mt-12 grid gap-4 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
        {items.map((item, i) => {
          const Icon = ICONS[i] ?? ShieldCheck;
          return (
            <StaggerItem key={item.title} className="h-full">
              <div className="group h-full rounded-2xl border bg-card p-6 transition-colors duration-300 hover:border-primary/40">
                <div className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-muted-foreground">{item.body}</p>
              </div>
            </StaggerItem>
          );
        })}
      </Stagger>
    </section>
  );
}
