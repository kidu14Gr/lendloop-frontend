'use client';

import { CalendarCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useRouter } from '@/i18n/navigation';
import { fieldErrors, useErrorMessage } from '@/lib/api/use-error-message';
import { formatMoney, fromDateTimeInput, toDateTimeInput } from '@/lib/format';
import { useRequestLoan } from '../hooks';
import { type ListingDetail, quote } from '../types';
import { PriceTag } from './price-tag';

function defaultWindow() {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  start.setHours(9, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { start: toDateTimeInput(start), end: toDateTimeInput(end) };
}

/** Pick dates, see the total, send the request. */
export function RequestLoanCard({ listing }: { listing: ListingDetail }) {
  const t = useTranslations('listing.request');
  const locale = useLocale();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const request = useRequestLoan(listing.id);
  const [{ start, end }, setWindow] = useState(defaultWindow);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const errors = fieldErrors(request.error);
  const currency =
    listing.pricing.type === 'PAID'
      ? listing.pricing.currency
      : (listing.currency ?? 'ETB');

  const estimate = useMemo(() => {
    const s = new Date(start);
    const e = new Date(end);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e <= s)
      return null;
    return quote(listing.pricing, listing.depositMinor, quantity, s, e);
  }, [start, end, quantity, listing.pricing, listing.depositMinor]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const startsAt = fromDateTimeInput(start);
    const endsAt = fromDateTimeInput(end);
    if (!startsAt || !endsAt) return;
    request.mutate(
      { startsAt, endsAt, quantity, message: message.trim() || undefined },
      {
        onSuccess: (loan) => {
          toast.success(t('sent'));
          router.push(`/loans/${loan.id}`);
        },
        onError: (error) => toast.error(errorMessage(error)),
      },
    );
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-4 rounded-3xl border bg-card p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-baseline justify-between gap-3">
        <PriceTag pricing={listing.pricing} className="text-2xl" />
        {listing.depositMinor !== null && (
          <span className="text-sm text-muted-foreground">
            {t('deposit', {
              amount: formatMoney(listing.depositMinor, currency, locale),
            })}
          </span>
        )}
      </div>
      <div className="grid gap-3 min-[420px]:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <Field id="start" label={t('from')} error={errors.startsAt}>
          <Input
            id="start"
            type="datetime-local"
            value={start}
            onChange={(e) =>
              setWindow((w) => ({ ...w, start: e.target.value }))
            }
          />
        </Field>
        <Field id="end" label={t('to')} error={errors.endsAt}>
          <Input
            id="end"
            type="datetime-local"
            value={end}
            min={start}
            onChange={(e) => setWindow((w) => ({ ...w, end: e.target.value }))}
          />
        </Field>
      </div>
      {listing.quantity > 1 && (
        <Field
          id="quantity"
          label={t('quantity', { max: listing.quantity })}
          error={errors.quantity}
        >
          <Input
            id="quantity"
            type="number"
            inputMode="numeric"
            min={1}
            max={listing.quantity}
            value={quantity}
            onChange={(e) =>
              setQuantity(
                Math.max(
                  1,
                  Math.min(listing.quantity, Number(e.target.value) || 1),
                ),
              )
            }
          />
        </Field>
      )}
      <Field
        id="message"
        label={t('message')}
        optional
        optionalLabel={t('optional')}
      >
        <Textarea
          id="message"
          rows={3}
          maxLength={1000}
          placeholder={t('messagePlaceholder')}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </Field>

      {estimate && (
        <div className="space-y-1.5 rounded-2xl bg-muted/70 p-4 text-sm">
          {estimate.units !== null && listing.pricing.type === 'PAID' && (
            <div className="flex justify-between gap-3 text-muted-foreground">
              <span>
                {t('units', {
                  count: estimate.units,
                  period: listing.pricing.period,
                })}
              </span>
              {quantity > 1 && <span>× {quantity}</span>}
            </div>
          )}
          <div className="flex justify-between gap-3 text-base font-semibold">
            <span>{t('total')}</span>
            <span>
              {estimate.totalMinor === 0
                ? t('free')
                : formatMoney(estimate.totalMinor, currency, locale)}
            </span>
          </div>
          {estimate.depositMinor !== null && (
            <div className="flex justify-between gap-3 text-muted-foreground">
              <span>{t('depositLine')}</span>
              <span>
                {formatMoney(estimate.depositMinor, currency, locale)}
              </span>
            </div>
          )}
        </div>
      )}

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={request.isPending || !estimate}
      >
        {request.isPending ? <Spinner /> : <CalendarCheck />}
        {t('submit')}
      </Button>
      <p className="text-center text-xs text-muted-foreground">{t('hint')}</p>
    </form>
  );
}
