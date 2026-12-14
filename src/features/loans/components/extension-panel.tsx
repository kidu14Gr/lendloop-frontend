'use client';

import { CalendarClock, Check, X } from 'lucide-react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { quote } from '@/features/listings/types';
import { fieldErrors, useErrorMessage } from '@/lib/api/use-error-message';
import { formatMoney, fromDateTimeInput, toDateTimeInput } from '@/lib/format';
import { useLoanExtension } from '../hooks';
import type { LoanDetail, LoanStatus } from '../types';

/** While the item is (or is about to be) with the borrower. */
const EXTENDABLE: LoanStatus[] = ['APPROVED', 'PICKED_UP', 'OVERDUE'];

/** Ask for more time (borrower) or answer the ask (lender). */
export function ExtensionPanel({ loan }: { loan: LoanDetail }) {
  const t = useTranslations('loanExtension');
  const format = useFormatter();
  const locale = useLocale();
  const errorMessage = useErrorMessage();
  const extension = useLoanExtension(loan.id);
  const [dialog, setDialog] = useState<'request' | 'decline' | null>(null);
  const [endsAt, setEndsAt] = useState('');
  const [text, setText] = useState('');
  const errors = fieldErrors(extension.error);

  if (!EXTENDABLE.includes(loan.status) || loan.myRole === 'moderator')
    return null;
  const pending = loan.extensionRequest;
  if (loan.myRole === 'lender' && !pending) return null;

  const when = (iso: string) =>
    format.dateTime(new Date(iso), { dateStyle: 'medium', timeStyle: 'short' });
  const currency = loan.currency ?? 'ETB';
  const newTotal = (iso: string) =>
    loan.pricing.type === 'PAID'
      ? quote(
          loan.pricing,
          null,
          loan.quantity,
          new Date(loan.startsAt),
          new Date(iso),
        ).totalMinor
      : null;

  const done = (message: string) => () => {
    toast.success(message);
    setDialog(null);
    setText('');
  };
  const failed = (e: unknown) => toast.error(errorMessage(e));

  function openRequest() {
    const next = new Date(pending?.endsAt ?? loan.endsAt);
    if (!pending) next.setDate(next.getDate() + 1);
    setEndsAt(toDateTimeInput(next));
    setText(pending?.note ?? '');
    setDialog('request');
  }

  const requestedIso = fromDateTimeInput(endsAt);
  const requestedTotal = requestedIso ? newTotal(requestedIso) : null;

  return (
    <section className="space-y-3 rounded-3xl border bg-card p-5 sm:p-6">
      <h2 className="flex items-center gap-2 font-semibold">
        <CalendarClock className="size-4 text-muted-foreground" />
        {t(loan.myRole === 'lender' ? 'titleLender' : 'title')}
      </h2>

      {pending ? (
        <div className="space-y-2 rounded-2xl bg-primary/10 p-3 text-sm">
          <p>
            {loan.myRole === 'lender'
              ? t('askedLender', {
                  name: loan.borrower.displayName,
                  date: when(pending.endsAt),
                })
              : t('askedBorrower', {
                  name: loan.lender.displayName,
                  date: when(pending.endsAt),
                })}
          </p>
          {pending.note && <p className="italic">“{pending.note}”</p>}
          {newTotal(pending.endsAt) !== null && (
            <p className="text-muted-foreground">
              {t('newTotal', {
                amount: formatMoney(
                  newTotal(pending.endsAt)!,
                  currency,
                  locale,
                ),
              })}
            </p>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          {t('hint', { date: when(loan.endsAt) })}
        </p>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        {loan.myRole === 'borrower' ? (
          <Button variant="outline" className="sm:flex-1" onClick={openRequest}>
            <CalendarClock />
            {pending ? t('change') : t('ask')}
          </Button>
        ) : (
          <>
            <Button
              className="sm:flex-1"
              disabled={extension.isPending}
              onClick={() =>
                extension.mutate(
                  { action: 'approve' },
                  { onSuccess: done(t('approved')), onError: failed },
                )
              }
            >
              {extension.isPending &&
              extension.variables?.action === 'approve' ? (
                <Spinner />
              ) : (
                <Check />
              )}
              {t('approve')}
            </Button>
            <Button
              variant="outline"
              className="sm:flex-1"
              onClick={() => setDialog('decline')}
            >
              <X />
              {t('decline')}
            </Button>
          </>
        )}
      </div>

      <Dialog
        open={dialog !== null}
        onOpenChange={(open) => !open && setDialog(null)}
      >
        {dialog === 'request' && (
          <DialogContent title={t('askTitle')} description={t('askBody')}>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!requestedIso) return;
                extension.mutate(
                  {
                    action: 'request',
                    endsAt: requestedIso,
                    note: text.trim() || undefined,
                  },
                  { onSuccess: done(t('sent')), onError: failed },
                );
              }}
            >
              <Field id="extend-until" label={t('until')} error={errors.endsAt}>
                <Input
                  id="extend-until"
                  type="datetime-local"
                  value={endsAt}
                  min={toDateTimeInput(new Date(loan.endsAt))}
                  onChange={(e) => setEndsAt(e.target.value)}
                />
              </Field>
              {requestedTotal !== null && (
                <p className="text-sm text-muted-foreground">
                  {t('newTotal', {
                    amount: formatMoney(requestedTotal, currency, locale),
                  })}
                </p>
              )}
              <Field
                id="extend-note"
                label={t('note')}
                optional
                optionalLabel={t('optional')}
              >
                <Textarea
                  id="extend-note"
                  rows={3}
                  maxLength={500}
                  placeholder={t('notePlaceholder')}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              </Field>
              <Button
                type="submit"
                className="w-full"
                disabled={extension.isPending || !requestedIso}
              >
                {extension.isPending && <Spinner />}
                {t('send')}
              </Button>
            </form>
          </DialogContent>
        )}
        {dialog === 'decline' && (
          <DialogContent
            title={t('declineTitle')}
            description={t('declineBody')}
          >
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                extension.mutate(
                  { action: 'decline', reason: text.trim() || undefined },
                  { onSuccess: done(t('declined')), onError: failed },
                );
              }}
            >
              <Field
                id="decline-reason"
                label={t('reason')}
                optional
                optionalLabel={t('optional')}
              >
                <Textarea
                  id="decline-reason"
                  rows={3}
                  maxLength={500}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              </Field>
              <Button
                type="submit"
                className="w-full"
                disabled={extension.isPending}
              >
                {extension.isPending && <Spinner />}
                {t('decline')}
              </Button>
            </form>
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}
