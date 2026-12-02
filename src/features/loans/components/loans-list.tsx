'use client';

import { Handshake, ImageOff } from 'lucide-react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useCallback, useState } from 'react';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Avatar } from '@/components/ui/avatar';
import { Segmented } from '@/components/ui/segmented';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { useInViewCallback } from '@/hooks/use-in-view-callback';
import { Link } from '@/i18n/navigation';
import { formatMoney } from '@/lib/format';
import { useLoans } from '../hooks';
import type { LoanSummary } from '../types';
import { LoanStatusBadge } from './loan-status-badge';

function LoanRow({ loan }: { loan: LoanSummary }) {
  const t = useTranslations('loans');
  const format = useFormatter();
  const locale = useLocale();
  const other = loan.myRole === 'lender' ? loan.borrower : loan.lender;
  const needsMe = loan.allowedActions.some(
    (a) => a === 'approve' || a === 'pickup' || a === 'return',
  );
  return (
    <Link
      href={`/loans/${loan.id}`}
      className="flex gap-3 rounded-2xl border bg-card p-3 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:gap-4 sm:p-4"
    >
      <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-muted sm:size-24">
        {loan.listing.coverPhotoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={loan.listing.coverPhotoUrl}
            alt=""
            className="size-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="grid size-full place-items-center text-muted-foreground/60">
            <ImageOff className="size-6" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <LoanStatusBadge status={loan.status} />
          {needsMe && (
            <span className="text-xs font-semibold text-primary">
              {t('yourTurn')}
            </span>
          )}
        </div>
        <p className="truncate font-semibold">{loan.listing.title}</p>
        <p className="text-sm text-muted-foreground">
          {format.dateTimeRange(
            new Date(loan.startsAt),
            new Date(loan.endsAt),
            { dateStyle: 'medium' },
          )}
        </p>
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
            <Avatar
              name={other.displayName}
              src={other.avatarUrl}
              className="size-5 text-[9px]"
            />
            <span className="truncate">{other.displayName}</span>
          </span>
          {loan.totalMinor !== null && loan.totalMinor > 0 && loan.currency && (
            <span className="shrink-0 font-semibold">
              {formatMoney(loan.totalMinor, loan.currency, locale)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function LoansList() {
  const t = useTranslations('loans');
  const [role, setRole] = useState<'borrower' | 'lender'>('borrower');
  const [state, setState] = useState<'open' | 'closed'>('open');
  const loans = useLoans({ role, state });
  const items = loans.data?.pages.flatMap((p) => p.items) ?? [];
  const loadMore = useCallback(() => {
    if (loans.hasNextPage && !loans.isFetchingNextPage)
      void loans.fetchNextPage();
  }, [loans]);
  const sentinel = useInViewCallback<HTMLDivElement>(
    loadMore,
    Boolean(loans.hasNextPage),
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
        <p className="text-muted-foreground">{t('subtitle')}</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Segmented
          label={t('title')}
          value={role}
          onChange={setRole}
          options={[
            { value: 'borrower', label: t('borrowing') },
            { value: 'lender', label: t('lending') },
          ]}
        />
        <Segmented
          label={t('state')}
          value={state}
          onChange={setState}
          options={[
            { value: 'open', label: t('open') },
            { value: 'closed', label: t('closed') },
          ]}
        />
      </div>
      {loans.isError ? (
        <ErrorState error={loans.error} onRetry={() => loans.refetch()} />
      ) : loans.isPending ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Handshake}
          title={t(role === 'borrower' ? 'emptyBorrowing' : 'emptyLending')}
          body={t('emptyBody')}
        />
      ) : (
        <ul className="space-y-3">
          {items.map((loan) => (
            <li key={loan.id}>
              <LoanRow loan={loan} />
            </li>
          ))}
        </ul>
      )}
      <div ref={sentinel} className="flex justify-center">
        {loans.isFetchingNextPage && <Spinner />}
      </div>
    </div>
  );
}
