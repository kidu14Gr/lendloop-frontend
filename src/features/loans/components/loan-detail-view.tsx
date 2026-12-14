'use client';

import { ArrowLeft, CalendarRange, MessageCircle, Phone } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { ErrorState } from '@/components/common/error-state';
import { Reveal } from '@/components/motion/reveal';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { useOpenLoanConversation } from '@/features/chat/hooks';
import { Link, useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/api/use-error-message';
import { cn } from '@/lib/utils';
import { useLoan } from '../hooks';
import { ExtensionPanel } from './extension-panel';
import { LoanActions } from './loan-actions';
import { LoanStatusBadge } from './loan-status-badge';
import { PaymentsPanel } from './payments-panel';
import { ReviewPanel } from './review-panel';

export function LoanDetailView({ loanId }: { loanId: string }) {
  const t = useTranslations('loans');
  const ts = useTranslations('loanStatus');
  const te = useTranslations('loanExtension');
  const format = useFormatter();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const loan = useLoan(loanId);
  const openChat = useOpenLoanConversation();

  if (loan.isPending)
    return <Skeleton className="mx-auto h-96 max-w-3xl rounded-3xl" />;
  if (loan.isError)
    return <ErrorState error={loan.error} onRetry={() => loan.refetch()} />;
  const data = loan.data;
  const other = data.myRole === 'lender' ? data.borrower : data.lender;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/loans"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {t('back')}
      </Link>

      <Reveal className="space-y-4 rounded-3xl border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <LoanStatusBadge status={data.status} />
          <span className="text-sm text-muted-foreground">
            {t(data.myRole === 'lender' ? 'youLend' : 'youBorrow')}
          </span>
        </div>
        <Link
          href={`/rentals/${data.listing.id}`}
          className="block text-2xl font-bold tracking-tight hover:text-primary sm:text-3xl"
        >
          {data.listing.title}
        </Link>
        <p className="flex items-center gap-2 text-muted-foreground">
          <CalendarRange className="size-4 shrink-0" />
          {format.dateTimeRange(
            new Date(data.startsAt),
            new Date(data.endsAt),
            { dateStyle: 'medium', timeStyle: 'short' },
          )}
          {data.quantity > 1 && <span>· × {data.quantity}</span>}
        </p>
        <div className="flex flex-col gap-3 rounded-2xl bg-muted/60 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar
              name={other.displayName}
              src={other.avatarUrl}
              className="size-10"
            />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">
                {t(data.myRole === 'lender' ? 'borrower' : 'lender')}
              </p>
              <p className="truncate font-semibold">{other.displayName}</p>
            </div>
          </div>
          <div className="flex gap-2">
            {data.counterpartPhone && (
              <Button asChild variant="outline" size="sm">
                <a href={`tel:${data.counterpartPhone}`}>
                  <Phone />
                  {t('call')}
                </a>
              </Button>
            )}
            {data.myRole !== 'moderator' && (
              <Button
                variant="outline"
                size="sm"
                disabled={openChat.isPending}
                onClick={() =>
                  openChat.mutate(data.id, {
                    onSuccess: (c) => router.push(`/messages/${c.id}`),
                    onError: (e) => toast.error(errorMessage(e)),
                  })
                }
              >
                {openChat.isPending ? <Spinner /> : <MessageCircle />}
                {t('message')}
              </Button>
            )}
          </div>
        </div>
        {data.borrowerMessage && (
          <p className="rounded-2xl border border-dashed p-3 text-sm italic">
            “{data.borrowerMessage}”
          </p>
        )}
        {data.rejectionReason && (
          <p className="text-sm text-destructive">
            {t('reason', { reason: data.rejectionReason })}
          </p>
        )}
        <LoanActions loan={data} />
      </Reveal>

      <ExtensionPanel loan={data} />
      <PaymentsPanel loan={data} />
      <ReviewPanel loan={data} />

      <section className="rounded-3xl border bg-card p-5 sm:p-6">
        <h2 className="mb-4 font-semibold">{t('history')}</h2>
        <ol className="relative space-y-4 border-l pl-6">
          {data.events.map((event, i) => (
            <li key={event.id} className="relative">
              <span
                className={cn(
                  'absolute top-1 -left-[1.95rem] size-3 rounded-full ring-4 ring-card',
                  i === data.events.length - 1
                    ? 'bg-primary'
                    : 'bg-muted-foreground/40',
                )}
              />
              <p className="font-medium">
                {event.kind ? te(`event.${event.kind}`) : ts(event.toStatus)}
                {event.extendedTo &&
                  ` → ${format.dateTime(new Date(event.extendedTo), {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}`}
              </p>
              <p className="text-sm text-muted-foreground">
                {format.dateTime(new Date(event.createdAt), {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
                {event.actor
                  ? ` · ${event.actor.displayName}`
                  : ` · ${t('system')}`}
              </p>
              {event.note && <p className="mt-1 text-sm">“{event.note}”</p>}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
