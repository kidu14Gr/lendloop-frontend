'use client';

import { ArrowLeftRight, Scale } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCurrentCommunity } from '@/features/communities/use-current-community';
import { cn } from '@/lib/utils';
import { useAdminCommunity } from '../admin-community';
import { ConsoleHeading } from '../console-shell';
import { useModeratedLoans, useResolveDispute } from '../hooks';
import type { ModeratedLoan } from '../types';
import {
  ListSkeleton,
  LoadMore,
  Person,
  ReasonDialog,
  StatusPill,
} from './widgets';

export function DisputesPanel() {
  const t = useTranslations('console.admin.disputes');
  const { communityId } = useAdminCommunity();
  const loans = useModeratedLoans(communityId, { status: 'DISPUTED' });
  const items = loans.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-5">
      <ConsoleHeading title={t('title')} subtitle={t('subtitle')} />
      {loans.isError ? (
        <ErrorState error={loans.error} onRetry={() => loans.refetch()} />
      ) : loans.isPending ? (
        <ListSkeleton rows={2} />
      ) : items.length === 0 ? (
        <EmptyState icon={Scale} title={t('empty')} body={t('emptyBody')} />
      ) : (
        <ul className="space-y-3">
          {items.map((loan) => (
            <DisputeCard key={loan.id} loan={loan} />
          ))}
        </ul>
      )}
      <LoadMore
        hasNextPage={loans.hasNextPage}
        isFetchingNextPage={loans.isFetchingNextPage}
        fetchNextPage={loans.fetchNextPage}
      />
    </div>
  );
}

function DisputeCard({ loan }: { loan: ModeratedLoan }) {
  const t = useTranslations('console.admin.disputes');
  const format = useFormatter();
  const { communityId } = useAdminCommunity();
  const resolve = useResolveDispute(communityId);
  const { me } = useCurrentCommunity();
  const isParty = me?.id === loan.borrower.id || me?.id === loan.lender.id;
  const [open, setOpen] = useState(false);
  const [outcome, setOutcome] = useState<'RETURNED' | 'CANCELLED'>('RETURNED');
  const money = (minor: number | null) =>
    minor === null || !loan.currency
      ? '—'
      : format.number(minor / 100, {
          style: 'currency',
          currency: loan.currency,
        });
  const date = (value: string) =>
    format.dateTime(new Date(value), { dateStyle: 'medium' });

  return (
    <li
      aria-label={loan.listing.title}
      className="rounded-2xl border bg-card p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold">
            {loan.listing.title}
          </h2>
          <p className="text-sm text-muted-foreground">
            {date(loan.startsAt)} – {date(loan.endsAt)}
          </p>
        </div>
        <StatusPill status={loan.status} />
      </div>

      <div className="mt-4 grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <Person
          name={loan.borrower.displayName}
          avatarUrl={loan.borrower.avatarUrl}
          sub={t('borrower')}
        />
        <ArrowLeftRight
          className="hidden size-4 text-muted-foreground sm:block"
          aria-hidden
        />
        <Person
          name={loan.lender.displayName}
          avatarUrl={loan.lender.avatarUrl}
          sub={t('lender')}
        />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-muted/50 p-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs text-muted-foreground">{t('total')}</dt>
          <dd className="font-semibold tabular-nums">
            {loan.pricing.type === 'FREE' ? t('free') : money(loan.totalMinor)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{t('paid')}</dt>
          <dd className="tabular-nums">
            {loan.pricing.type === 'FREE' ? '—' : money(loan.amountPaidMinor)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{t('payment')}</dt>
          <dd>
            <Badge variant="secondary">
              {t(`paymentStatus.${loan.paymentStatus}`)}
            </Badge>
          </dd>
        </div>
      </dl>

      {loan.dispute && (
        <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm">
          <p className="text-xs text-muted-foreground">
            {t('raisedBy', {
              name: loan.dispute.raisedBy?.displayName ?? '—',
              date: date(loan.dispute.raisedAt),
            })}
          </p>
          {loan.dispute.reason && (
            <p className="mt-1 whitespace-pre-line">“{loan.dispute.reason}”</p>
          )}
        </div>
      )}

      <div className="mt-4">
        {isParty ? (
          <p className="text-sm text-muted-foreground">{t('ownDispute')}</p>
        ) : (
          <Button size="sm" onClick={() => setOpen(true)}>
            <Scale />
            {t('resolve')}
          </Button>
        )}
      </div>

      <ReasonDialog
        open={open}
        onOpenChange={setOpen}
        title={t('resolveTitle', { title: loan.listing.title })}
        description={t('resolveBody')}
        reasonLabel={t('note')}
        reasonRequired
        confirmLabel={t('confirm')}
        onConfirm={(note) =>
          resolve
            .mutateAsync({ loanId: loan.id, outcome, note })
            .then(() => toast.success(t('resolved')))
        }
      >
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium">{t('outcome')}</legend>
          {(['RETURNED', 'CANCELLED'] as const).map((value) => (
            <label
              key={value}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition-colors',
                outcome === value && 'border-primary bg-primary/5',
              )}
            >
              <input
                type="radio"
                name={`outcome-${loan.id}`}
                value={value}
                checked={outcome === value}
                onChange={() => setOutcome(value)}
                className="mt-0.5 size-4 accent-primary"
              />
              <span>
                <span className="font-medium">
                  {t(`outcomes.${value}.label`)}
                </span>
                <span className="block text-muted-foreground">
                  {t(`outcomes.${value}.hint`)}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
      </ReasonDialog>
    </li>
  );
}
