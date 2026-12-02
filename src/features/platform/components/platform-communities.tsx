'use client';

import { Building2, MapPin, Plus, Power, PowerOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useRouter } from '@/i18n/navigation';
import { ApiError } from '@/lib/api/errors';
import { fieldErrors, useErrorMessage } from '@/lib/api/use-error-message';
import type { CommunityOverviewRow } from '../../admin/types';
import { ConsoleHeading } from '../../admin/console-shell';
import { useUpdateCommunity } from '../../admin/hooks';
import {
  ListSkeleton,
  ReasonDialog,
  StatusPill,
  TimeAgo,
} from '../../admin/components/widgets';
import { useCreateCommunity, usePlatformCommunities } from '../hooks';
import { ToggleSwitch } from './toggle-switch';

const ADMIN_COMMUNITY_KEY = 'lendloop-admin-community';
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** "Bole Neighbors!" → "bole-neighbors" (ASCII only; Amharic gives ""). */
export function slugify(name: string): string {
  return name
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
}

export function PlatformCommunities() {
  const t = useTranslations('console.platform.communities');
  const communities = usePlatformCommunities();
  const [creating, setCreating] = useState(false);

  return (
    <div className="space-y-5">
      <ConsoleHeading
        title={t('title')}
        subtitle={t('subtitle')}
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus />
            {t('create')}
          </Button>
        }
      />

      {communities.isError ? (
        <ErrorState
          error={communities.error}
          onRetry={() => communities.refetch()}
        />
      ) : !communities.data ? (
        <ListSkeleton rows={3} />
      ) : communities.data.length === 0 ? (
        <EmptyState
          icon={Building2}
          title={t('empty')}
          body={t('emptyBody')}
          action={
            <Button onClick={() => setCreating(true)}>
              <Plus />
              {t('create')}
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {communities.data.map((c) => (
            <CommunityCard key={c.id} community={c} />
          ))}
        </ul>
      )}

      <Dialog open={creating} onOpenChange={setCreating}>
        {creating && (
          <CreateCommunityDialog onDone={() => setCreating(false)} />
        )}
      </Dialog>
    </div>
  );
}

function CommunityCard({ community: c }: { community: CommunityOverviewRow }) {
  const t = useTranslations('console.platform.communities');
  const router = useRouter();
  const update = useUpdateCommunity(c.id);
  const [confirming, setConfirming] = useState(false);

  function openConsole() {
    try {
      window.localStorage.setItem(ADMIN_COMMUNITY_KEY, c.id);
    } catch {
      // Private mode: the console opens on its default community.
    }
    router.push('/admin');
  }

  const figures = [
    { label: t('members'), value: c.stats.members },
    {
      label: t('pending'),
      value: c.stats.pendingApplications,
      highlight: c.stats.pendingApplications > 0,
    },
    { label: t('listings'), value: c.stats.activeListings },
    { label: t('openLoans'), value: c.stats.openLoans },
    {
      label: t('openReports'),
      value: c.stats.openReports,
      highlight: c.stats.openReports > 0,
    },
  ];

  return (
    <li aria-label={c.name}>
      <article className="flex h-full flex-col gap-4 rounded-2xl border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h2 className="truncate text-lg font-semibold">{c.name}</h2>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <span className="font-mono">/{c.slug}</span>
              {c.city && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" />
                  {c.city}
                </span>
              )}
              <span>
                {t('created')} <TimeAgo value={c.createdAt} />
              </span>
            </p>
          </div>
          <StatusPill status={c.isActive ? 'ACTIVE' : 'INACTIVE'} />
        </div>

        <dl className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-3 sm:grid-cols-5">
          {figures.map((f) => (
            <div
              key={f.label}
              className={
                f.highlight
                  ? 'rounded-xl bg-primary/10 p-2.5 text-primary'
                  : 'rounded-xl bg-muted/60 p-2.5'
              }
            >
              <dt className="truncate text-xs opacity-80">{f.label}</dt>
              <dd className="text-lg font-semibold tabular-nums">{f.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <ToggleSwitch
            checked={c.isActive}
            onChange={() => setConfirming(true)}
            label={t('activeLabel', { name: c.name })}
            disabled={update.isPending}
          />
          <Button variant="outline" size="sm" onClick={openConsole}>
            {t('openConsole')}
          </Button>
        </div>
      </article>

      <ReasonDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={
          c.isActive
            ? t('deactivateTitle', { name: c.name })
            : t('activateTitle', { name: c.name })
        }
        description={c.isActive ? t('deactivateBody') : t('activateBody')}
        confirmLabel={c.isActive ? t('deactivate') : t('activate')}
        destructive={c.isActive}
        onConfirm={async () => {
          await update.mutateAsync({ isActive: !c.isActive });
          toast.success(
            c.isActive
              ? t('deactivated', { name: c.name })
              : t('activated', { name: c.name }),
          );
        }}
      >
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          {c.isActive ? (
            <PowerOff className="size-4" />
          ) : (
            <Power className="size-4" />
          )}
          {c.name}
        </p>
      </ReasonDialog>
    </li>
  );
}

function CreateCommunityDialog({ onDone }: { onDone: () => void }) {
  const t = useTranslations('console.platform.communities.form');
  const tc = useTranslations('common');
  const errorMessage = useErrorMessage();
  const create = useCreateCommunity();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [city, setCity] = useState('Addis Ababa');
  const [description, setDescription] = useState('');
  const [requireInviteCode, setRequireInviteCode] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const effectiveSlug = slugTouched ? slug : slugify(name);
  const errors = fieldErrors(error);
  const slugError =
    error instanceof ApiError && error.code === 'SLUG_TAKEN'
      ? t('slugTaken')
      : (errors.slug ??
        (effectiveSlug && !SLUG_PATTERN.test(effectiveSlug)
          ? t('slugPattern')
          : undefined));
  const generalError =
    error !== null &&
    !Object.keys(errors).length &&
    !(error instanceof ApiError && error.code === 'SLUG_TAKEN');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      const created = await create.mutateAsync({
        name: name.trim(),
        slug: effectiveSlug,
        city: city.trim() || undefined,
        description: description.trim() || undefined,
        settings: { requireInviteCode },
      });
      toast.success(t('created', { name: created.name }));
      onDone();
    } catch (e) {
      setError(e);
    }
  }

  return (
    <DialogContent title={t('title')} description={t('description')}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field id="community-name" label={t('name')} error={errors.name}>
          <Input
            id="community-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('namePlaceholder')}
            maxLength={120}
            autoFocus
          />
        </Field>
        <Field
          id="community-slug"
          label={t('slug')}
          error={slugError}
          hint={t('slugHint')}
        >
          <Input
            id="community-slug"
            value={effectiveSlug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value.toLowerCase());
            }}
            placeholder="bole-neighbors"
            maxLength={80}
            className="font-mono"
          />
        </Field>
        <Field
          id="community-city"
          label={t('city')}
          optional
          optionalLabel={tc('optional')}
          error={errors.city}
        >
          <Input
            id="community-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            maxLength={120}
          />
        </Field>
        <Field
          id="community-description"
          label={t('descriptionLabel')}
          optional
          optionalLabel={tc('optional')}
          error={errors.description}
        >
          <Textarea
            id="community-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={2000}
          />
        </Field>
        <ToggleSwitch
          checked={requireInviteCode}
          onChange={setRequireInviteCode}
          label={t('requireInviteCode')}
          showLabel
        />
        {generalError && (
          <p
            role="alert"
            className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {errorMessage(error)}
          </p>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={onDone}>
            {tc('cancel')}
          </Button>
          <Button
            type="submit"
            disabled={
              create.isPending ||
              name.trim().length < 2 ||
              !SLUG_PATTERN.test(effectiveSlug) ||
              effectiveSlug.length < 2
            }
          >
            {create.isPending && <Spinner />}
            {t('submit')}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}
