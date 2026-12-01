'use client';

import {
  HandHeart,
  MessageCircle,
  Search,
  Star,
  type LucideIcon,
} from 'lucide-react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { Reveal } from '@/components/motion/reveal';
import { SectionHeadingClient } from './section-heading-client';

const ICONS: LucideIcon[] = [HandHeart, Search, MessageCircle, Star];

/**
 * Four steps with a line that fills as you scroll through them. On large
 * screens the heading stays pinned beside the steps.
 */
export function HowItWorks() {
  const t = useTranslations('landing.how');
  const steps = t.raw('steps') as { title: string; body: string }[];
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 70%', 'end 60%'],
  });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section id="how" className="relative scroll-mt-20 border-y bg-muted/40">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:py-28">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeadingClient eyebrow={t('eyebrow')} title={t('title')} />
        </div>

        <ol ref={ref} className="relative space-y-10">
          {/* Track + scroll-linked fill */}
          <div
            aria-hidden
            className="absolute top-2 bottom-2 left-6 w-0.5 -translate-x-1/2 rounded-full bg-border"
          />
          <motion.div
            aria-hidden
            className="absolute top-2 bottom-2 left-6 w-0.5 origin-top -translate-x-1/2 rounded-full bg-gradient-to-b from-primary to-accent"
            style={{ scaleY: reduce ? 1 : fill }}
          />
          {steps.map((step, i) => {
            const Icon = ICONS[i] ?? Star;
            return (
              <Reveal
                as="li"
                key={step.title}
                direction="left"
                className="relative flex gap-5 sm:gap-6"
              >
                <div className="relative z-10 grid size-12 shrink-0 place-items-center rounded-2xl border bg-card text-primary shadow-sm">
                  <Icon className="size-5" />
                </div>
                <div className="pt-1.5">
                  <p className="text-xs font-bold tracking-widest text-muted-foreground">
                    0{i + 1}
                  </p>
                  <h3 className="mt-1 text-xl font-semibold sm:text-2xl">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-md text-muted-foreground">
                    {step.body}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
