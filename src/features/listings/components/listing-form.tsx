'use client';

import { Check, Search, Sparkles } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Segmented } from '@/components/ui/segmented';
import { Select } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { useDebounced } from '@/hooks/use-debounced';
import { useRouter } from '@/i18n/navigation';
import { fieldErrors, useErrorMessage } from '@/lib/api/use-error-message';
import { formatMoney, toMinor } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
  type ListingInput,
  useCatalogSearch,
  useCategories,
  useSaveListing,
} from '../hooks';
import type {
  CatalogItem,
  ItemCondition,
  ListingDetail,
  PricingPeriod,
} from '../types';

const CONDITIONS: ItemCondition[] = ['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'WORN'];
const PERIODS: PricingPeriod[] = ['HOUR', 'DAY', 'WEEK'];

/** Create or edit a Rentals listing. After creating, the owner adds photos on the listing page. */
export function ListingForm({ listing }: { listing?: ListingDetail }) {
  const t = useTranslations('listingForm');
  const tc = useTranslations('listing.condition');
  const tp = useTranslations('pricing');
  const locale = useLocale();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const categories = useCategories('RENTAL');
  const save = useSaveListing(listing?.id);
  const errors = fieldErrors(save.error);

  const [title, setTitle] = useState(listing?.title ?? '');
  const [description, setDescription] = useState(listing?.description ?? '');
  const [categoryId, setCategoryId] = useState(listing?.category.id ?? '');
  const [catalogItemId, setCatalogItemId] = useState<string | null>(
    listing?.catalogItemId ?? null,
  );
  const [condition, setCondition] = useState<ItemCondition>(
    listing?.condition ?? 'GOOD',
  );
  const [paid, setPaid] = useState<'free' | 'paid'>(
    listing?.pricing.type === 'PAID' ? 'paid' : 'free',
  );
  const [amount, setAmount] = useState(
    listing?.pricing.type === 'PAID'
      ? String(listing.pricing.amountMinor / 100)
      : '',
  );
  const [period, setPeriod] = useState<PricingPeriod>(
    listing?.pricing.type === 'PAID' ? listing.pricing.period : 'DAY',
  );
  const [deposit, setDeposit] = useState(
    listing?.depositMinor ? String(listing.depositMinor / 100) : '',
  );
  const [quantity, setQuantity] = useState(listing?.quantity ?? 1);
  const [pickupNotes, setPickupNotes] = useState(listing?.pickupNotes ?? '');

  const [templateQuery, setTemplateQuery] = useState('');
  const templates = useCatalogSearch(useDebounced(templateQuery));

  function applyTemplate(item: CatalogItem) {
    setTitle(item.name);
    setCategoryId(item.categoryId);
    setCatalogItemId(item.id);
    if (item.description && !description) setDescription(item.description);
    if (item.suggestedPrice) {
      setPaid('paid');
      setAmount(String(item.suggestedPrice.amountMinor / 100));
      setPeriod(item.suggestedPrice.period);
    }
    setTemplateQuery('');
    toast.success(t('templateApplied', { name: item.name }));
  }

  const amountMinor = toMinor(amount);
  const valid =
    title.trim().length >= 3 && categoryId && (paid === 'free' || amountMinor);

  function submit(status: 'ACTIVE' | 'DRAFT') {
    if (!valid) return;
    const input: ListingInput = {
      title: title.trim(),
      description: description.trim() || null,
      categoryId,
      catalogItemId,
      condition,
      pricing:
        paid === 'paid' && amountMinor
          ? { type: 'PAID', amountMinor, period }
          : { type: 'FREE' },
      depositMinor: toMinor(deposit),
      quantity,
      pickupNotes: pickupNotes.trim() || null,
      ...(!listing && { status }),
    };
    save.mutate(input, {
      onSuccess: (saved) => {
        toast.success(
          listing
            ? t('updated')
            : status === 'DRAFT'
              ? t('createdDraft')
              : t('created'),
        );
        router.push(`/rentals/${saved.id}`);
      },
      onError: (error) => toast.error(errorMessage(error)),
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit('ACTIVE');
      }}
      className="mx-auto max-w-2xl space-y-6"
      noValidate
    >
      {!listing && (
        <section className="space-y-3 rounded-3xl border bg-gradient-to-br from-primary/8 to-accent/8 p-5 sm:p-6">
          <div className="flex items-center gap-2 font-semibold">
            <Sparkles className="size-4 text-primary" />
            {t('templateTitle')}
          </div>
          <p className="text-sm text-muted-foreground">{t('templateHint')}</p>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={templateQuery}
              onChange={(e) => setTemplateQuery(e.target.value)}
              placeholder={t('templatePlaceholder')}
              className="pl-10"
              aria-label={t('templateTitle')}
            />
          </div>
          {templates.data && templateQuery.trim().length >= 2 && (
            <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
              {templates.data.items.length === 0 && (
                <li className="p-3 text-sm text-muted-foreground">
                  {t('noTemplates')}
                </li>
              )}
              {templates.data.items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => applyTemplate(item)}
                    className="flex w-full items-center justify-between gap-3 p-3 text-left transition-colors hover:bg-muted"
                  >
                    <span className="min-w-0 truncate font-medium">
                      {item.name}
                    </span>
                    {item.suggestedPrice && (
                      <span className="shrink-0 text-sm text-muted-foreground">
                        {tp('per', {
                          price: formatMoney(
                            item.suggestedPrice.amountMinor,
                            item.suggestedPrice.currency,
                            locale,
                          ),
                          period: tp(item.suggestedPrice.period),
                        })}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="space-y-5 rounded-3xl border bg-card p-5 sm:p-6">
        <Field id="title" label={t('title')} error={errors.title}>
          <Input
            id="title"
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('titlePlaceholder')}
          />
        </Field>
        <Field id="category" label={t('category')} error={errors.categoryId}>
          <Select
            id="category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            required
          >
            <option value="" disabled>
              {t('categoryPlaceholder')}
            </option>
            {categories.data?.map((top) =>
              top.children.length ? (
                <optgroup key={top.id} label={top.name}>
                  <option value={top.id}>{top.name}</option>
                  {top.children.map((child) => (
                    <option key={child.id} value={child.id}>
                      {child.name}
                    </option>
                  ))}
                </optgroup>
              ) : (
                <option key={top.id} value={top.id}>
                  {top.name}
                </option>
              ),
            )}
          </Select>
        </Field>
        <Field
          id="description"
          label={t('description')}
          optional
          optionalLabel={t('optional')}
        >
          <Textarea
            id="description"
            rows={4}
            maxLength={4000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t('descriptionPlaceholder')}
          />
        </Field>
        <div className="space-y-2">
          <p className="text-sm font-medium">{t('condition')}</p>
          <div className="flex flex-wrap gap-2">
            {CONDITIONS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setCondition(value)}
                className={cn(
                  'flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors',
                  condition === value
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'hover:border-primary/40',
                )}
              >
                {condition === value && <Check className="size-3.5" />}
                {tc(value)}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-5 rounded-3xl border bg-card p-5 sm:p-6">
        <div className="space-y-2">
          <p className="text-sm font-medium">{t('pricing')}</p>
          <Segmented
            label={t('pricing')}
            value={paid}
            onChange={setPaid}
            options={[
              { value: 'free', label: tp('free') },
              { value: 'paid', label: t('paid') },
            ]}
          />
        </div>
        {paid === 'paid' && (
          <div className="grid gap-4 min-[420px]:grid-cols-[1fr_auto]">
            <Field
              id="amount"
              label={t('amount')}
              error={errors['pricing.amountMinor']}
            >
              <Input
                id="amount"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="300"
              />
            </Field>
            <Field id="period" label={t('per')}>
              <Select
                id="period"
                value={period}
                onChange={(e) => setPeriod(e.target.value as PricingPeriod)}
              >
                {PERIODS.map((p) => (
                  <option key={p} value={p}>
                    {tp(p)}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        )}
        <div className="grid gap-4 min-[420px]:grid-cols-2">
          <Field
            id="deposit"
            label={t('deposit')}
            optional
            optionalLabel={t('optional')}
            hint={t('depositHint')}
          >
            <Input
              id="deposit"
              inputMode="decimal"
              value={deposit}
              onChange={(e) => setDeposit(e.target.value)}
              placeholder="0"
            />
          </Field>
          <Field id="qty" label={t('quantity')} hint={t('quantityHint')}>
            <Input
              id="qty"
              type="number"
              inputMode="numeric"
              min={1}
              max={1000}
              value={quantity}
              onChange={(e) =>
                setQuantity(Math.max(1, Number(e.target.value) || 1))
              }
            />
          </Field>
        </div>
        <Field
          id="pickup"
          label={t('pickup')}
          optional
          optionalLabel={t('optional')}
        >
          <Input
            id="pickup"
            maxLength={500}
            value={pickupNotes}
            onChange={(e) => setPickupNotes(e.target.value)}
            placeholder={t('pickupPlaceholder')}
          />
        </Field>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {!listing && (
          <Button
            type="button"
            variant="outline"
            disabled={!valid || save.isPending}
            onClick={() => submit('DRAFT')}
          >
            {t('saveDraft')}
          </Button>
        )}
        <Button type="submit" disabled={!valid || save.isPending}>
          {save.isPending && <Spinner />}
          {listing ? t('save') : t('publish')}
        </Button>
      </div>
    </form>
  );
}
