'use client';

import { Reveal } from '@/components/motion/reveal';

/** Left-aligned heading for client sections. */
export function SectionHeadingClient({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}) {
  return (
    <Reveal className="space-y-3">
      <p className="text-sm font-semibold tracking-wider text-primary uppercase">
        {eyebrow}
      </p>
      <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
        {title}
      </h2>
    </Reveal>
  );
}
