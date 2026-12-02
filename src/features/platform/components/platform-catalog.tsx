'use client';

import { FolderTree, Library, Pencil, Plus, Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Segmented } from '@/components/ui/segmented';
import { Select } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { ApiError } from '@/lib/api/errors';
import { fieldErrors, useErrorMessage } from '@/lib/api/use-error-message';
import type {
  CatalogItemAdminView,
  CategoryAdminView,
  CategoryScope,
  PricingPeriod,
  Translations,
} from '../../admin/types';
import { ConsoleHeading } from '../../admin/console-shell';
import { ListSkeleton, LoadMore } from '../../admin/components/widgets';
import {
  usePlatformCatalogItems,
  usePlatformCategories,
  useSaveCatalogItem,
  useSaveCategory,
} from '../hooks';
import { ToggleSwitch } from './toggle-switch';

type Tab = 'categories' | 'items';

/** Name in the UI language, falling back to English. */
function useLocalName() {
  const locale = useLocale() as 'en' | 'am';
  return (tr: Translations) => tr[locale]?.name || tr.en.name;
}

export function PlatformCatalog() {
  const t = useTranslations('console.platform.catalog');
  const [tab, setTab] = useState<Tab>('categories');
  return (
    <div className="space-y-5">
      <ConsoleHeading title={t('title')} subtitle={t('subtitle')} />
      <Segmented
        label={t('title')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'categories', label: t('tabs.categories') },
          { value: 'items', label: t('tabs.items') },
        ]}
      />
      {tab === 'categories' ? <CategoriesTab /> : <ItemsTab />}
    </div>
  );
}

// ── Categories ──

function CategoriesTab() {
  const t = useTranslations('console.platform.catalog.categories');
  const categories = usePlatformCategories();
  const save = useSaveCategory();
  const localName = useLocalName();
  const [editing, setEditing] = useState<CategoryAdminView | 'new' | null>(
    null,
  );

  const tree = useMemo(() => {
    const all = categories.data ?? [];
    const top = all
      .filter((c) => !c.parentId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    return top.map((parent) => ({
      parent,
      children: all
        .filter((c) => c.parentId === parent.id)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    }));
  }, [categories.data]);

  function toggle(category: CategoryAdminView, isActive: boolean) {
    save.mutate(
      { id: category.id, isActive },
      {
        onSuccess: () =>
          toast.success(
            isActive
              ? t('enabled', { name: localName(category.translations) })
              : t('disabled', { name: localName(category.translations) }),
          ),
        onError: () => toast.error(t('toggleFailed')),
      },
    );
  }

  const row = (c: CategoryAdminView, child: boolean) => (
    <li
      key={c.id}
      aria-label={c.translations.en.name}
      className={child ? 'ml-4 border-l pl-3 sm:ml-8 sm:pl-4' : undefined}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border bg-card p-3">
        <div className="min-w-0 flex-1 basis-48">
          <p className="truncate font-medium">
            {c.translations.en.name}
            {c.translations.am?.name && (
              <span
                lang="am"
                className="ml-2 font-normal text-muted-foreground"
              >
                {c.translations.am.name}
              </span>
            )}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            <span className="font-mono">{c.slug}</span>
            {c.icon && <> · {c.icon}</>} · {t('order', { order: c.sortOrder })}
          </p>
        </div>
        <Badge variant="secondary">{t(`scope.${c.scope}`)}</Badge>
        <ToggleSwitch
          checked={c.isActive}
          onChange={(v) => toggle(c, v)}
          label={t('activeLabel', { name: c.translations.en.name })}
          disabled={save.isPending}
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setEditing(c)}
          aria-label={t('editLabel', { name: c.translations.en.name })}
        >
          <Pencil />
          <span className="max-sm:sr-only">{t('edit')}</span>
        </Button>
      </div>
    </li>
  );

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {t('count', { count: categories.data?.length ?? 0 })}
        </p>
        <Button onClick={() => setEditing('new')}>
          <Plus />
          {t('create')}
        </Button>
      </div>
      {categories.isError ? (
        <ErrorState
          error={categories.error}
          onRetry={() => categories.refetch()}
        />
      ) : !categories.data ? (
        <ListSkeleton />
      ) : tree.length === 0 ? (
        <EmptyState icon={FolderTree} title={t('empty')} />
      ) : (
        <ul className="space-y-2">
          {tree.map(({ parent, children }) => (
            <li key={parent.id} className="space-y-2">
              <ul className="space-y-2">
                {row(parent, false)}
                {children.map((c) => row(c, true))}
              </ul>
            </li>
          ))}
        </ul>
      )}
      <Dialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
      >
        {editing && (
          <CategoryDialog
            category={editing === 'new' ? null : editing}
            parents={(categories.data ?? []).filter((c) => !c.parentId)}
            onDone={() => setEditing(null)}
          />
        )}
      </Dialog>
    </section>
  );
}

/** EN (required) + AM (optional) name and description inputs. */
function TranslationFields({
  prefix,
  value,
  onChange,
  errors,
}: {
  prefix: string;
  value: { enName: string; enDesc: string; amName: string; amDesc: string };
  onChange: (next: {
    enName: string;
    enDesc: string;
    amName: string;
    amDesc: string;
  }) => void;
  errors: Record<string, string>;
}) {
  const t = useTranslations('console.platform.catalog.form');
  const tc = useTranslations('common');
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field
        id={`${prefix}-en-name`}
        label={t('enName')}
        error={errors['translations.en.name']}
      >
        <Input
          id={`${prefix}-en-name`}
          value={value.enName}
          maxLength={80}
          onChange={(e) => onChange({ ...value, enName: e.target.value })}
        />
      </Field>
      <Field
        id={`${prefix}-am-name`}
        label={t('amName')}
        optional
        optionalLabel={tc('optional')}
        error={errors['translations.am.name']}
      >
        <Input
          id={`${prefix}-am-name`}
          lang="am"
          value={value.amName}
          maxLength={80}
          onChange={(e) => onChange({ ...value, amName: e.target.value })}
        />
      </Field>
      <Field
        id={`${prefix}-en-desc`}
        label={t('enDescription')}
        optional
        optionalLabel={tc('optional')}
        error={errors['translations.en.description']}
      >
        <Textarea
          id={`${prefix}-en-desc`}
          className="min-h-20"
          value={value.enDesc}
          maxLength={500}
          onChange={(e) => onChange({ ...value, enDesc: e.target.value })}
        />
      </Field>
      <Field
        id={`${prefix}-am-desc`}
        label={t('amDescription')}
        optional
        optionalLabel={tc('optional')}
        error={errors['translations.am.description']}
      >
        <Textarea
          id={`${prefix}-am-desc`}
          lang="am"
          className="min-h-20"
          value={value.amDesc}
          maxLength={500}
          onChange={(e) => onChange({ ...value, amDesc: e.target.value })}
        />
      </Field>
    </div>
  );
}

const fromTranslations = (tr?: Translations) => ({
  enName: tr?.en.name ?? '',
  enDesc: tr?.en.description ?? '',
  amName: tr?.am?.name ?? '',
  amDesc: tr?.am?.description ?? '',
});

function toTranslations(v: ReturnType<typeof fromTranslations>): Translations {
  const part = (name: string, description: string) => ({
    name: name.trim(),
    ...(description.trim() ? { description: description.trim() } : {}),
  });
  return {
    en: part(v.enName, v.enDesc),
    ...(v.amName.trim() ? { am: part(v.amName, v.amDesc) } : {}),
  };
}

/** Field errors, with SLUG_TAKEN shown on the slug input. */
function useFormErrors(error: unknown) {
  const t = useTranslations('console.platform.catalog.form');
  const errors = fieldErrors(error);
  if (error instanceof ApiError && error.code === 'SLUG_TAKEN')
    errors.slug = t('slugTaken');
  const general = error !== null && Object.keys(errors).length === 0;
  return { errors, general };
}

function FormFooter({
  pending,
  disabled,
  onCancel,
  error,
  general,
}: {
  pending: boolean;
  disabled: boolean;
  onCancel: () => void;
  error: unknown;
  general: boolean;
}) {
  const tc = useTranslations('common');
  const errorMessage = useErrorMessage();
  return (
    <>
      {general && (
        <p
          role="alert"
          className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {errorMessage(error)}
        </p>
      )}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" onClick={onCancel}>
          {tc('cancel')}
        </Button>
        <Button type="submit" disabled={pending || disabled}>
          {pending && <Spinner />}
          {tc('save')}
        </Button>
      </div>
    </>
  );
}

function CategoryDialog({
  category,
  parents,
  onDone,
}: {
  category: CategoryAdminView | null;
  parents: CategoryAdminView[];
  onDone: () => void;
}) {
  const t = useTranslations('console.platform.catalog');
  const save = useSaveCategory();
  const [slug, setSlug] = useState(category?.slug ?? '');
  const [scope, setScope] = useState<CategoryScope>(
    category?.scope ?? 'RENTAL',
  );
  const [parentId, setParentId] = useState(category?.parentId ?? '');
  const [names, setNames] = useState(fromTranslations(category?.translations));
  const [icon, setIcon] = useState(category?.icon ?? '');
  const [sortOrder, setSortOrder] = useState(String(category?.sortOrder ?? 0));
  const [error, setError] = useState<unknown>(null);
  const { errors, general } = useFormErrors(error);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      const body = {
        scope,
        parentId: parentId || null,
        translations: toTranslations(names),
        icon: icon.trim() || null,
        sortOrder: Number(sortOrder) || 0,
      };
      const saved = await save.mutateAsync(
        category
          ? { id: category.id, ...body }
          : { slug: slug.trim(), ...body },
      );
      toast.success(
        t('categories.saved', { name: saved.translations.en.name }),
      );
      onDone();
    } catch (e) {
      setError(e);
    }
  }

  return (
    <DialogContent
      title={category ? t('categories.editTitle') : t('categories.createTitle')}
      className="sm:max-w-2xl"
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {!category && (
          <Field
            id="category-slug"
            label={t('form.slug')}
            error={errors.slug}
            hint={t('form.slugHint')}
          >
            <Input
              id="category-slug"
              className="font-mono"
              value={slug}
              maxLength={80}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              placeholder="garden-tools"
            />
          </Field>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            id="category-scope"
            label={t('form.scope')}
            error={errors.scope}
          >
            <Select
              id="category-scope"
              value={scope}
              onChange={(e) => setScope(e.target.value as CategoryScope)}
            >
              {(['RENTAL', 'SHARE', 'BOTH'] as const).map((s) => (
                <option key={s} value={s}>
                  {t(`categories.scope.${s}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            id="category-parent"
            label={t('form.parent')}
            error={errors.parentId}
          >
            <Select
              id="category-parent"
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
            >
              <option value="">{t('form.noParent')}</option>
              {parents
                .filter((p) => p.id !== category?.id)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.translations.en.name}
                  </option>
                ))}
            </Select>
          </Field>
        </div>
        <TranslationFields
          prefix="category"
          value={names}
          onChange={setNames}
          errors={errors}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            id="category-icon"
            label={t('form.icon')}
            hint={t('form.iconHint')}
            error={errors.icon}
          >
            <Input
              id="category-icon"
              value={icon}
              maxLength={64}
              onChange={(e) => setIcon(e.target.value)}
              placeholder="hammer"
            />
          </Field>
          <Field
            id="category-order"
            label={t('form.sortOrder')}
            error={errors.sortOrder}
          >
            <Input
              id="category-order"
              type="number"
              inputMode="numeric"
              min={-1000}
              max={1000}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            />
          </Field>
        </div>
        <FormFooter
          pending={save.isPending}
          disabled={
            !names.enName.trim() || (!category && slug.trim().length < 2)
          }
          onCancel={onDone}
          error={error}
          general={general}
        />
      </form>
    </DialogContent>
  );
}

// ── Catalog items ──

function formatPrice(
  price: CatalogItemAdminView['suggestedPrice'],
  per: (p: PricingPeriod) => string,
) {
  if (!price) return null;
  const amount = (price.amountMinor / 100).toLocaleString(undefined, {
    maximumFractionDigits: 2,
  });
  return `${amount} ${price.currency} / ${per(price.period)}`;
}

function ItemsTab() {
  const t = useTranslations('console.platform.catalog.items');
  const tp = useTranslations('console.platform.catalog.period');
  const items = usePlatformCatalogItems();
  const categories = usePlatformCategories();
  const save = useSaveCatalogItem();
  const localName = useLocalName();
  const [q, setQ] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [editing, setEditing] = useState<CatalogItemAdminView | 'new' | null>(
    null,
  );

  const categoryById = useMemo(
    () => new Map((categories.data ?? []).map((c) => [c.id, c])),
    [categories.data],
  );
  const all = useMemo(
    () => items.data?.pages.flatMap((p) => p.items) ?? [],
    [items.data],
  );
  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return all.filter((item) => {
      if (categoryFilter) {
        const category = categoryById.get(item.categoryId);
        if (
          item.categoryId !== categoryFilter &&
          category?.parentId !== categoryFilter
        )
          return false;
      }
      if (!needle) return true;
      return [
        item.slug,
        item.translations.en.name,
        item.translations.am?.name ?? '',
      ].some((s) => s.toLowerCase().includes(needle));
    });
  }, [all, q, categoryFilter, categoryById]);

  function toggle(item: CatalogItemAdminView, isActive: boolean) {
    save.mutate(
      { id: item.id, isActive },
      {
        onSuccess: () =>
          toast.success(
            isActive
              ? t('enabled', { name: localName(item.translations) })
              : t('disabled', { name: localName(item.translations) }),
          ),
        onError: () => toast.error(t('toggleFailed')),
      },
    );
  }

  const topLevel = (categories.data ?? []).filter((c) => !c.parentId);

  return (
    <section className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_14rem_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label={t('search')}
            placeholder={t('search')}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          aria-label={t('categoryFilter')}
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">{t('allCategories')}</option>
          {topLevel.map((c) => (
            <option key={c.id} value={c.id}>
              {localName(c.translations)}
            </option>
          ))}
        </Select>
        <Button onClick={() => setEditing('new')}>
          <Plus />
          {t('create')}
        </Button>
      </div>

      {items.isError ? (
        <ErrorState error={items.error} onRetry={() => items.refetch()} />
      ) : items.isPending ? (
        <ListSkeleton />
      ) : visible.length === 0 ? (
        <EmptyState icon={Library} title={t('empty')} />
      ) : (
        <ul className="space-y-2">
          {visible.map((item) => {
            const category = categoryById.get(item.categoryId);
            const price = formatPrice(item.suggestedPrice, (p) => tp(p));
            return (
              <li key={item.id} aria-label={item.translations.en.name}>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border bg-card p-3">
                  <div className="min-w-0 flex-1 basis-48">
                    <p className="truncate font-medium">
                      {item.translations.en.name}
                      {item.translations.am?.name && (
                        <span
                          lang="am"
                          className="ml-2 font-normal text-muted-foreground"
                        >
                          {item.translations.am.name}
                        </span>
                      )}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {category ? localName(category.translations) : '—'} ·{' '}
                      <span className="font-mono">{item.slug}</span>
                    </p>
                  </div>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {price ?? t('noPrice')}
                  </span>
                  <ToggleSwitch
                    checked={item.isActive}
                    onChange={(v) => toggle(item, v)}
                    label={t('activeLabel', {
                      name: item.translations.en.name,
                    })}
                    disabled={save.isPending}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditing(item)}
                    aria-label={t('editLabel', {
                      name: item.translations.en.name,
                    })}
                  >
                    <Pencil />
                    <span className="max-sm:sr-only">{t('edit')}</span>
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <LoadMore
        hasNextPage={items.hasNextPage}
        isFetchingNextPage={items.isFetchingNextPage}
        fetchNextPage={items.fetchNextPage}
      />

      <Dialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
      >
        {editing && (
          <CatalogItemDialog
            item={editing === 'new' ? null : editing}
            categories={categories.data ?? []}
            onDone={() => setEditing(null)}
          />
        )}
      </Dialog>
    </section>
  );
}

function CatalogItemDialog({
  item,
  categories,
  onDone,
}: {
  item: CatalogItemAdminView | null;
  categories: CategoryAdminView[];
  onDone: () => void;
}) {
  const t = useTranslations('console.platform.catalog');
  const save = useSaveCatalogItem();
  const [slug, setSlug] = useState(item?.slug ?? '');
  const [categoryId, setCategoryId] = useState(item?.categoryId ?? '');
  const [names, setNames] = useState(fromTranslations(item?.translations));
  const [hasPrice, setHasPrice] = useState(Boolean(item?.suggestedPrice));
  const [amount, setAmount] = useState(
    item?.suggestedPrice ? String(item.suggestedPrice.amountMinor / 100) : '',
  );
  const [currency, setCurrency] = useState(
    item?.suggestedPrice?.currency ?? 'ETB',
  );
  const [period, setPeriod] = useState<PricingPeriod>(
    item?.suggestedPrice?.period ?? 'DAY',
  );
  const [sortOrder, setSortOrder] = useState(String(item?.sortOrder ?? 0));
  const [error, setError] = useState<unknown>(null);
  const { errors, general } = useFormErrors(error);

  const top = categories.filter((c) => !c.parentId);
  const priceMinor = Math.round(Number(amount) * 100);
  const priceInvalid =
    hasPrice && (!Number.isFinite(priceMinor) || priceMinor <= 0);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      const body = {
        categoryId,
        translations: toTranslations(names),
        suggestedPrice: hasPrice
          ? {
              amountMinor: priceMinor,
              currency: currency.trim().toUpperCase(),
              period,
            }
          : null,
        sortOrder: Number(sortOrder) || 0,
      };
      const saved = await save.mutateAsync(
        item ? { id: item.id, ...body } : { slug: slug.trim(), ...body },
      );
      toast.success(t('items.saved', { name: saved.translations.en.name }));
      onDone();
    } catch (e) {
      setError(e);
    }
  }

  return (
    <DialogContent
      title={item ? t('items.editTitle') : t('items.createTitle')}
      className="sm:max-w-2xl"
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {!item && (
          <Field
            id="item-slug"
            label={t('form.slug')}
            error={errors.slug}
            hint={t('form.slugHint')}
          >
            <Input
              id="item-slug"
              className="font-mono"
              value={slug}
              maxLength={120}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              placeholder="hammer-drill"
            />
          </Field>
        )}
        <Field
          id="item-category"
          label={t('form.category')}
          error={errors.categoryId}
        >
          <Select
            id="item-category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="" disabled>
              {t('form.pickCategory')}
            </option>
            {top.map((parent) => (
              <optgroup key={parent.id} label={parent.translations.en.name}>
                <option value={parent.id}>{parent.translations.en.name}</option>
                {categories
                  .filter((c) => c.parentId === parent.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      — {c.translations.en.name}
                    </option>
                  ))}
              </optgroup>
            ))}
          </Select>
        </Field>
        <TranslationFields
          prefix="item"
          value={names}
          onChange={setNames}
          errors={errors}
        />
        <fieldset className="space-y-3 rounded-2xl border p-4">
          <legend className="px-1 text-sm font-medium">
            {t('form.suggestedPrice')}
          </legend>
          <ToggleSwitch
            checked={hasPrice}
            onChange={setHasPrice}
            label={t('form.hasPrice')}
            showLabel
          />
          {hasPrice && (
            <div className="grid gap-3 min-[420px]:grid-cols-3">
              <Field
                id="item-amount"
                label={t('form.amount')}
                error={
                  errors['suggestedPrice.amountMinor'] ??
                  (priceInvalid && amount ? t('form.amountInvalid') : undefined)
                }
              >
                <Input
                  id="item-amount"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </Field>
              <Field
                id="item-currency"
                label={t('form.currency')}
                error={errors['suggestedPrice.currency']}
              >
                <Input
                  id="item-currency"
                  value={currency}
                  maxLength={3}
                  onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                />
              </Field>
              <Field id="item-period" label={t('form.period')}>
                <Select
                  id="item-period"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value as PricingPeriod)}
                >
                  {(['HOUR', 'DAY', 'WEEK'] as const).map((p) => (
                    <option key={p} value={p}>
                      {t(`period.${p}`)}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          )}
        </fieldset>
        <Field
          id="item-order"
          label={t('form.sortOrder')}
          error={errors.sortOrder}
        >
          <Input
            id="item-order"
            type="number"
            inputMode="numeric"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          />
        </Field>
        <FormFooter
          pending={save.isPending}
          disabled={
            !names.enName.trim() ||
            !categoryId ||
            priceInvalid ||
            (!item && slug.trim().length < 2)
          }
          onCancel={onDone}
          error={error}
          general={general}
        />
      </form>
    </DialogContent>
  );
}
