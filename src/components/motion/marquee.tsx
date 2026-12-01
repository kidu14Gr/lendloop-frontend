import { cn } from '@/lib/utils';

/**
 * Endless horizontal scroll (pure CSS, pauses on hover and for reduced
 * motion). Children are rendered twice for a seamless loop.
 */
export function Marquee({
  children,
  className,
  reverse = false,
  durationSeconds = 40,
}: {
  children: React.ReactNode;
  className?: string;
  reverse?: boolean;
  durationSeconds?: number;
}) {
  return (
    <div
      className={cn(
        'group relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]',
        className,
      )}
    >
      {[0, 1].map((copy) => (
        <div
          key={copy}
          aria-hidden={copy === 1}
          className="flex shrink-0 animate-marquee items-center gap-4 pr-4 group-hover:[animation-play-state:paused] motion-reduce:animate-none"
          style={{
            animationDuration: `${durationSeconds}s`,
            animationDirection: reverse ? 'reverse' : 'normal',
          }}
        >
          {children}
        </div>
      ))}
    </div>
  );
}
