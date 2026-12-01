import { cn } from '@/lib/utils';

/**
 * Decorative border inspired by tibeb, the woven band on Ethiopian
 * habesha cloth: repeating diamonds and crosses in brand colors. Drawn with
 * `currentColor` + theme tokens, so it works in light and dark mode.
 */
export function TibebBand({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      className={cn('h-5 w-full', className)}
      preserveAspectRatio="none"
    >
      <defs>
        <pattern
          id="tibeb"
          width="40"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <rect width="40" height="2" className="fill-primary/70" />
          <rect y="18" width="40" height="2" className="fill-primary/70" />
          <path d="M10 4 L16 10 L10 16 L4 10 Z" className="fill-accent/80" />
          <path d="M30 4 L36 10 L30 16 L24 10 Z" className="fill-primary/80" />
          <path
            d="M20 7 v6 M17 10 h6"
            className="stroke-foreground/30"
            strokeWidth="1.5"
          />
          <path
            d="M0 7 v6 M-3 10 h6 M40 7 v6 M37 10 h6"
            className="stroke-foreground/30"
            strokeWidth="1.5"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#tibeb)" />
    </svg>
  );
}
