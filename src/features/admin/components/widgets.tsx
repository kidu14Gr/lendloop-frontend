'use client';

import type { LucideIcon } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useFormatter, useTranslations } from 'next-intl';
import { useTimeAgo } from '@/lib/use-time-ago';
import { useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Textarea } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Link } from '@/i18n/navigation';
import { fieldErrors, useErrorMessage } from '@/lib/api/use-error-message';
import { cn } from '@/lib/utils';

/** One number on a dashboard; links to the page that explains it. */
export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  href,
  highlight,
}: {
  label: string;
  value: number | string | undefined;
  icon: LucideIcon;
  hint?: string;
  href?: string;
  /** Draws attention (e.g. work waiting for the admin). */
  highlight?: boolean;
}) {
  const body = (
    <div
      className={cn(
        'group flex h-full flex-col gap-3 rounded-2xl border bg-card p-4 transition-colors sm:p-5',
        href && 'hover:border-primary/40 hover:bg-primary/[0.03]',
        highlight && 'border-primary/40 bg-primary/[0.04]',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-muted-foreground">
          {label}
        </span>
        <span
          className={cn(
            'grid size-9 place-items-center rounded-xl bg-muted text-muted-foreground',
            highlight && 'bg-primary/15 text-primary',
          )}
        >
          <Icon className="size-4" />
        </span>
      </div>
      {value === undefined ? (
        <Skeleton className="h-8 w-16" />
      ) : (
        <span className="text-3xl font-bold tracking-tight tabular-nums">
          {value}
        </span>
      )}
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </div>
  );
  return href ? (
    <Link
      href={href as never}
      className="block rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-ring/30"
    >
      {body}
    </Link>
  ) : (
    body
  );
}

/** Loans per day for the last 30 days, as bars (with a hidden table for screen readers). */
export function PerDayChart({
  title,
  data,
}: {
  title: string;
  data: { day: string; count: number }[] | undefined;
}) {
  const format = useFormatter();
  const reduce = useReducedMotion();
  const max = Math.max(1, ...(data ?? []).map((d) => d.count));
  const total = (data ?? []).reduce((sum, d) => sum + d.count, 0);
  const label = (day: string) =>
    format.dateTime(new Date(`${day}T00:00:00Z`), {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
  return (
    <section className="rounded-2xl border bg-card p-4 sm:p-5">
      <div className="mb-4 flex items-baseline justify-between gap-2">
        <h2 className="font-semibold">{title}</h2>
        <span className="text-2xl font-bold tabular-nums">
          {data ? total : '–'}
        </span>
      </div>
      {!data ? (
        <Skeleton className="h-36 w-full" />
      ) : (
        <>
          <div className="flex h-36 items-end gap-[3px]" aria-hidden>
            {data.map((d, i) => (
              <motion.div
                key={d.day}
                title={`${label(d.day)}: ${d.count}`}
                initial={{ scaleY: reduce ? 1 : 0 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: reduce ? 0 : i * 0.015, duration: 0.4 }}
                style={{ height: `${Math.max(4, (d.count / max) * 100)}%` }}
                className={cn(
                  'flex-1 origin-bottom rounded-t-sm',
                  d.count ? 'bg-primary/80 hover:bg-primary' : 'bg-muted',
                )}
              />
            ))}
          </div>
          <div
            className="mt-2 flex justify-between text-xs text-muted-foreground"
            aria-hidden
          >
            <span>{label(data[0]?.day ?? '')}</span>
            <span>{label(data.at(-1)?.day ?? '')}</span>
          </div>
          <table className="sr-only">
            <caption>{title}</caption>
            <tbody>
              {data.map((d) => (
                <tr key={d.day}>
                  <th scope="row">{label(d.day)}</th>
                  <td>{d.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}

const TONES: Record<
  string,
  'default' | 'accent' | 'secondary' | 'outline' | 'destructive'
> = {
  ACTIVE: 'accent',
  PENDING: 'default',
  OPEN: 'default',
  REVIEWING: 'secondary',
  RESOLVED: 'accent',
  DISMISSED: 'outline',
  SUSPENDED: 'destructive',
  BANNED: 'destructive',
  REJECTED: 'outline',
  LEFT: 'outline',
  REVOKED: 'outline',
  EXPIRED: 'outline',
  USED_UP: 'secondary',
  DISPUTED: 'destructive',
  INACTIVE: 'outline',
};

/** A status as a coloured pill, translated from the `console.status` messages. */
export function StatusPill({ status }: { status: string }) {
  const t = useTranslations('console.status');
  return (
    <Badge variant={TONES[status] ?? 'secondary'}>
      {t.has(status as never) ? t(status as never) : status}
    </Badge>
  );
}

/** Avatar + name + a muted second line. */
export function Person({
  name,
  avatarUrl,
  sub,
}: {
  name: string | null;
  avatarUrl?: string | null;
  sub?: React.ReactNode;
}) {
  const display = name ?? '—';
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={display} src={avatarUrl} />
      <div className="min-w-0">
        <p className="truncate font-medium">{display}</p>
        {sub && <p className="truncate text-sm text-muted-foreground">{sub}</p>}
      </div>
    </div>
  );
}

/** "3 hours ago", with the exact time on hover. */
export function TimeAgo({ value }: { value: string | null | undefined }) {
  const format = useFormatter();
  const timeAgo = useTimeAgo();
  if (!value) return <span>—</span>;
  const date = new Date(value);
  return (
    <time
      dateTime={value}
      title={format.dateTime(date, { dateStyle: 'medium', timeStyle: 'short' })}
    >
      {timeAgo(date)}
    </time>
  );
}

/** "Load more" for infinite lists. */
export function LoadMore({
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
}: {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => unknown;
}) {
  const t = useTranslations('console');
  if (!hasNextPage) return null;
  return (
    <div className="flex justify-center pt-2">
      <Button
        variant="outline"
        onClick={() => void fetchNextPage()}
        disabled={isFetchingNextPage}
      >
        {isFetchingNextPage && <Spinner />}
        {t('loadMore')}
      </Button>
    </div>
  );
}

/** Rows while a list loads. */
export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-20 w-full rounded-2xl" />
      ))}
    </div>
  );
}

/**
 * Confirmation dialog with an optional (or required) written reason —
 * used for reject, suspend, resolve, ban… Errors from `onConfirm` show inline.
 */
export function ReasonDialog({
  open,
  onOpenChange,
  title,
  description,
  reasonLabel,
  reasonRequired = false,
  minLength = 3,
  confirmLabel,
  destructive,
  onConfirm,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Omit to hide the text box. */
  reasonLabel?: string;
  reasonRequired?: boolean;
  minLength?: number;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: (reason: string) => Promise<unknown>;
  /** Extra controls above the reason (e.g. an outcome picker). */
  children?: React.ReactNode;
}) {
  const t = useTranslations('common');
  const errorMessage = useErrorMessage();
  const [reason, setReason] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const errors = fieldErrors(error);
  const tooShort = reasonRequired && reason.trim().length < minLength;

  function change(next: boolean) {
    if (!next) {
      setReason('');
      setError(null);
    }
    onOpenChange(next);
  }

  async function confirm(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await onConfirm(reason.trim());
      change(false);
    } catch (e) {
      setError(e);
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogContent title={title} description={description}>
        <form onSubmit={confirm} className="space-y-4">
          {children}
          {reasonLabel && (
            <Field
              id="console-reason"
              label={reasonLabel}
              optional={!reasonRequired}
              optionalLabel={t('optional')}
              error={Object.values(errors)[0]}
            >
              <Textarea
                id="console-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={500}
                autoFocus
              />
            </Field>
          )}
          {error !== null && !Object.keys(errors).length && (
            <p
              role="alert"
              className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              {errorMessage(error)}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" onClick={() => change(false)}>
              {t('cancel')}
            </Button>
            <Button
              type="submit"
              variant={destructive ? 'destructive' : 'default'}
              disabled={pending || tooShort}
            >
              {pending && <Spinner />}
              {confirmLabel}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
