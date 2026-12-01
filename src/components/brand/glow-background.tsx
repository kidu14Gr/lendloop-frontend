import { cn } from '@/lib/utils';

/**
 * Soft brand-colored glows plus a faint dot grid. Colors come from theme
 * tokens at low opacity, so it suits both light and dark mode.
 */
export function GlowBackground({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent)]',
        className,
      )}
    >
      <div className="absolute -top-40 left-1/2 size-[42rem] -translate-x-[70%] rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute top-20 left-1/2 size-[36rem] translate-x-[10%] rounded-full bg-accent/15 blur-3xl" />
      <div className="absolute inset-0 [background-image:radial-gradient(var(--color-foreground)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)] [background-size:28px_28px] opacity-[0.06]" />
    </div>
  );
}
