'use client';

import { Banknote, HandCoins } from 'lucide-react';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useErrorMessage } from '@/lib/api/use-error-message';
import { formatMoney, toMinor } from '@/lib/format';
import { usePayments, useRecordPayment } from '../hooks';
import type { LoanDetail } from '../types';

const RECORDABLE = ['APPROVED', 'PICKED_UP', 'OVERDUE', 'RETURNED', 'DISPUTED'];

/** Total, what's paid, and (lender) recording payments received. */
export function PaymentsPanel({ loan }: { loan: LoanDetail }) {
  const t = useTranslations('payments');
  const format = useFormatter();
  const locale = useLocale();
  const errorMessage = useErrorMessage();
  const total = loan.totalMinor ?? 0;
  const currency = loan.currency ?? 'ETB';
  const payments = usePayments(
    loan.id,
    total > 0 && loan.paymentStatus !== 'NOT_REQUIRED',
  );
  const record = useRecordPayment(loan.id);
  const [open, setOpen] = useState(false);
  const remaining = Math.max(0, total - loan.amountPaidMinor);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  if (total === 0) return null;
  // Never went ahead and nothing changed hands: nothing to show.
  if (
    loan.status === 'REJECTED' ||
    (loan.status === 'CANCELLED' && loan.amountPaidMinor === 0)
  )
    return null;
  const canRecord =
    loan.myRole === 'lender' &&
    RECORDABLE.includes(loan.status) &&
    remaining > 0 &&
    loan.paymentStatus !== 'WAIVED';

  return (
    <section className="space-y-4 rounded-3xl border bg-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-semibold">
          <Banknote className="size-4 text-muted-foreground" />
          {t('title')}
        </h2>
        <Badge
          variant={
            loan.paymentStatus === 'PAID'
              ? 'accent'
              : loan.paymentStatus === 'PENDING'
                ? 'default'
                : 'secondary'
          }
        >
          {loan.status === 'REQUESTED'
            ? t('afterApproval')
            : t(`status.${loan.paymentStatus}`)}
        </Badge>
      </div>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-muted/60 p-3">
          <dt className="text-muted-foreground">{t('total')}</dt>
          <dd className="text-lg font-semibold">
            {formatMoney(total, currency, locale)}
          </dd>
        </div>
        <div className="rounded-xl bg-muted/60 p-3">
          <dt className="text-muted-foreground">{t('paid')}</dt>
          <dd className="text-lg font-semibold">
            {formatMoney(loan.amountPaidMinor, currency, locale)}
          </dd>
        </div>
      </dl>
      {loan.depositMinor !== null && (
        <p className="text-sm text-muted-foreground">
          {t('deposit', {
            amount: formatMoney(loan.depositMinor, currency, locale),
          })}
        </p>
      )}
      {payments.data && payments.data.length > 0 && (
        <ul className="space-y-1.5 text-sm">
          {payments.data.map((p) => (
            <li
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2"
            >
              <span>
                {formatMoney(p.amountMinor, p.currency, locale)}
                {p.note && (
                  <span className="text-muted-foreground"> · {p.note}</span>
                )}
              </span>
              <span className="text-muted-foreground">
                {p.status === 'REFUNDED'
                  ? t('refunded')
                  : p.paidAt &&
                    format.dateTime(new Date(p.paidAt), {
                      dateStyle: 'medium',
                    })}
              </span>
            </li>
          ))}
        </ul>
      )}
      {canRecord && (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            className="sm:flex-1"
            onClick={() => {
              setAmount(String(remaining / 100));
              setOpen(true);
            }}
          >
            <HandCoins />
            {t('record')}
          </Button>
          <Button
            variant="ghost"
            disabled={record.isPending}
            onClick={() =>
              record.mutate(
                { kind: 'waive' },
                {
                  onSuccess: () => toast.success(t('waived')),
                  onError: (e) => toast.error(errorMessage(e)),
                },
              )
            }
          >
            {t('waive')}
          </Button>
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title={t('recordTitle')} description={t('recordBody')}>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const amountMinor = toMinor(amount);
              if (!amountMinor) return;
              record.mutate(
                { kind: 'record', amountMinor, note: note.trim() || undefined },
                {
                  onSuccess: () => {
                    toast.success(t('recorded'));
                    setOpen(false);
                    setNote('');
                  },
                  onError: (err) => toast.error(errorMessage(err)),
                },
              );
            }}
          >
            <Field
              id="amount"
              label={t('amount', { currency })}
              hint={t('remaining', {
                amount: formatMoney(remaining, currency, locale),
              })}
            >
              <Input
                id="amount"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </Field>
            <Field
              id="note"
              label={t('note')}
              optional
              optionalLabel={t('optional')}
            >
              <Input
                id="note"
                maxLength={500}
                placeholder={t('notePlaceholder')}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </Field>
            <Button
              type="submit"
              className="w-full"
              disabled={record.isPending || !toMinor(amount)}
            >
              {record.isPending && <Spinner />}
              {t('confirm')}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
