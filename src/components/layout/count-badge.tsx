import { cn } from '@/lib/utils';

export function CountBadge({
  count,
  className,
}: {
  count?: number;
  className?: string;
}) {
  if (!count) return null;
  return (
    <span
      className={cn(
        'absolute -top-1 -right-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-primary px-1 text-[10px] leading-none font-bold text-primary-foreground ring-2 ring-background',
        className,
      )}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
}
