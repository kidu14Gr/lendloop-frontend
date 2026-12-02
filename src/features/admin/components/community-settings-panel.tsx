'use client';

import { Save } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { ErrorState } from '@/components/common/error-state';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { fieldErrors, useErrorMessage } from '@/lib/api/use-error-message';
import { useAdminCommunity } from '../admin-community';
import { ConsoleHeading } from '../console-shell';
import {
  useAdminCommunity as useCommunityQuery,
  useUpdateCommunity,
} from '../hooks';
import type { CommunityView } from '../types';

export function CommunitySettingsPanel() {
  const t = useTranslations('console.admin.settings');
  const { communityId } = useAdminCommunity();
  const community = useCommunityQuery(communityId);

  return (
    <div className="space-y-5">
      <ConsoleHeading title={t('title')} subtitle={t('subtitle')} />
      {community.isError ? (
        <ErrorState
          error={community.error}
          onRetry={() => community.refetch()}
        />
      ) : !community.data ? (
        <div className="space-y-4">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      ) : (
        // Re-keyed when fresh data arrives, so the form starts from it.
        <SettingsForm
          key={`${community.data.id}:${community.dataUpdatedAt}`}
          community={community.data}
        />
      )}
    </div>
  );
}

function SettingsForm({ community }: { community: CommunityView }) {
  const t = useTranslations('console.admin.settings');
  const errorMessage = useErrorMessage();
  const update = useUpdateCommunity(community.id);
  const [name, setName] = useState(community.name);
  const [description, setDescription] = useState(community.description ?? '');
  const [city, setCity] = useState(community.city ?? '');
  const [requireInviteCode, setRequireInviteCode] = useState(
    community.settings.requireInviteCode,
  );
  const [lifetime, setLifetime] = useState(
    String(community.settings.sharePostLifetimeHours),
  );
  const errors = fieldErrors(update.error);
  const lifetimeValid =
    /^\d+$/.test(lifetime) && +lifetime >= 1 && +lifetime <= 720;

  async function save(event: React.FormEvent) {
    event.preventDefault();
    try {
      await update.mutateAsync({
        name: name.trim(),
        description: description.trim() || null,
        city: city.trim() || null,
        settings: {
          requireInviteCode,
          sharePostLifetimeHours: Number(lifetime),
        },
      });
      toast.success(t('saved'));
    } catch (e) {
      if (!Object.keys(fieldErrors(e)).length) toast.error(errorMessage(e));
    }
  }

  return (
    <form onSubmit={save} className="space-y-6" noValidate>
      <section className="space-y-4 rounded-2xl border bg-card p-4 sm:p-6">
        <h2 className="font-semibold">{t('profile')}</h2>
        <Field id="community-name" label={t('name')} error={errors.name}>
          <Input
            id="community-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={120}
          />
        </Field>
        <Field
          id="community-description"
          label={t('description')}
          error={errors.description}
        >
          <Textarea
            id="community-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={2000}
          />
        </Field>
        <Field id="community-city" label={t('city')} error={errors.city}>
          <Input
            id="community-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            maxLength={120}
          />
        </Field>
      </section>

      <section className="space-y-4 rounded-2xl border bg-card p-4 sm:p-6">
        <h2 className="font-semibold">{t('rules')}</h2>
        <label className="flex cursor-pointer items-start justify-between gap-4">
          <span>
            <span className="block font-medium">{t('requireInviteCode')}</span>
            <span className="block text-sm text-muted-foreground">
              {t('requireInviteCodeHint')}
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={requireInviteCode}
            onChange={(e) => setRequireInviteCode(e.target.checked)}
            className="peer sr-only"
          />
          <span
            aria-hidden
            className="relative mt-1 inline-flex h-6 w-11 shrink-0 rounded-full bg-muted transition-colors peer-checked:bg-primary peer-focus-visible:ring-4 peer-focus-visible:ring-ring/30 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-background after:shadow after:transition-transform peer-checked:after:translate-x-5 motion-reduce:after:transition-none"
          />
        </label>
        <Field
          id="community-lifetime"
          label={t('lifetime')}
          hint={t('lifetimeHint')}
          error={
            errors['settings.sharePostLifetimeHours'] ??
            (lifetimeValid ? undefined : t('lifetimeInvalid'))
          }
        >
          <Input
            id="community-lifetime"
            type="number"
            inputMode="numeric"
            min={1}
            max={720}
            value={lifetime}
            onChange={(e) => setLifetime(e.target.value)}
            className="max-w-40"
          />
        </Field>
      </section>

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={
            update.isPending || !lifetimeValid || name.trim().length < 2
          }
        >
          {update.isPending ? <Spinner /> : <Save />}
          {t('save')}
        </Button>
      </div>
    </form>
  );
}
