import { cn } from '@/lib/utils';

/** Two linked loops: lending goes out and comes back. */
export function Logo({
  className,
  labelClassName,
}: {
  className?: string;
  labelClassName?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 font-bold tracking-tight',
        className,
      )}
    >
      <svg viewBox="0 0 32 32" aria-hidden className="size-7">
        <circle
          cx="12"
          cy="16"
          r="8"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="text-primary"
        />
        <circle
          cx="20"
          cy="16"
          r="8"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="text-accent"
        />
      </svg>
      <span className={labelClassName}>LendLoop</span>
    </span>
  );
}
