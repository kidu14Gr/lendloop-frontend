import { Reveal } from '@/components/motion/reveal';
import { cn } from '@/lib/utils';

export function SectionHeading({
  eyebrow,
  title,
  className,
  align = 'center',
}: {
  eyebrow: string;
  title: string;
  className?: string;
  align?: 'center' | 'left';
}) {
  return (
    <Reveal
      className={cn(
        'max-w-3xl space-y-3',
        align === 'center' && 'mx-auto text-center',
        className,
      )}
    >
      <p className="text-sm font-semibold tracking-wider text-primary uppercase">
        {eyebrow}
      </p>
      <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
        {title}
      </h2>
    </Reveal>
  );
}
