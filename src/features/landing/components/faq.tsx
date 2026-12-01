'use client';

import { useTranslations } from 'next-intl';
import { Reveal } from '@/components/motion/reveal';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { SectionHeadingClient } from './section-heading-client';

export function Faq() {
  const t = useTranslations('landing.faq');
  const items = t.raw('items') as { q: string; a: string }[];
  return (
    <section
      id="faq"
      className="mx-auto grid max-w-7xl scroll-mt-20 gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:py-28"
    >
      <SectionHeadingClient eyebrow={t('eyebrow')} title={t('title')} />
      <Reveal>
        <Accordion
          type="single"
          collapsible
          className="rounded-2xl border bg-card px-5 sm:px-7"
        >
          {items.map((item, i) => (
            <AccordionItem key={item.q} value={`q${i}`}>
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </section>
  );
}
