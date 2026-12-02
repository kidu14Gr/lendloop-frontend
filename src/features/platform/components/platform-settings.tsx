'use client';

import { LifeBuoy, Megaphone, Smartphone } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { ErrorState } from '@/components/common/error-state';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { fieldErrors, useErrorMessage } from '@/lib/api/use-error-message';
import type {
  SettingEntry,
  SettingKey,
  SettingsValues,
} from '../../admin/types';
import { ConsoleHeading } from '../../admin/console-shell';
import { ListSkeleton, TimeAgo } from '../../admin/components/widgets';
import { usePlatformSettings, useUpdateSetting } from '../hooks';
import { ToggleSwitch } from './toggle-switch';

export function PlatformSettings() {
  const t = useTranslations('console.platform.settings');
  const settings = usePlatformSettings();
  const find = <K extends SettingKey>(key: K) =>
    settings.data?.find((s) => s.key === key) as SettingEntry<K> | undefined;

  return (
    <div className="space-y-5">
      <ConsoleHeading title={t('title')} subtitle={t('subtitle')} />
      {settings.isError ? (
        <ErrorState error={settings.error} onRetry={() => settings.refetch()} />
      ) : !settings.data ? (
        <ListSkeleton rows={3} />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {/* Keyed by updatedAt: a saved value resets the form from fresh data. */}
          <MaintenanceCard
            key={`m-${find('maintenance')?.updatedAt}`}
            entry={find('maintenance')}
          />
          <SupportCard
            key={`s-${find('supportContact')?.updatedAt}`}
            entry={find('supportContact')}
          />
          <VersionCard
            key={`v-${find('minAppVersion')?.updatedAt}`}
            entry={find('minAppVersion')}
          />
        </div>
      )}
    </div>
  );
}

/** Saves one setting; returns field errors relative to `value`. */
function useSave<K extends SettingKey>(key: K) {
  const t = useTranslations('console.platform.settings');
  const update = useUpdateSetting();
  const errorMessage = useErrorMessage();
  const [error, setError] = useState<unknown>(null);
  const raw = fieldErrors(error);
  const errors = Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [k.replace(/^value\.?/, ''), v]),
  );
  const general =
    error !== null && Object.keys(raw).length === 0
      ? errorMessage(error)
      : null;
  async function save(value: SettingsValues[K]) {
    setError(null);
    try {
      await update.mutateAsync({ key, value });
      toast.success(t('saved'));
    } catch (e) {
      setError(e);
    }
  }
  return { save, errors, general, pending: update.isPending };
}

function SettingCard({
  icon: Icon,
  title,
  body,
  entry,
  general,
  pending,
  onSubmit,
  children,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  entry: SettingEntry | undefined;
  general: string | null;
  pending: boolean;
  onSubmit: () => void;
  children: React.ReactNode;
}) {
  const t = useTranslations('console.platform.settings');
  const tc = useTranslations('common');
  return (
    <section
      aria-label={title}
      className="rounded-2xl border bg-card p-4 sm:p-5"
    >
      <form
        noValidate
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <Icon className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 className="font-semibold">{title}</h2>
            <p className="text-sm text-muted-foreground">{body}</p>
          </div>
        </div>
        {children}
        {general && (
          <p
            role="alert"
            className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {general}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <p className="text-xs text-muted-foreground">
            {entry?.updatedAt ? (
              <>
                {t('lastChanged', {
                  name: entry.updatedBy?.displayName ?? '—',
                })}{' '}
                · <TimeAgo value={entry.updatedAt} />
              </>
            ) : (
              t('neverChanged')
            )}
          </p>
          <Button type="submit" disabled={pending}>
            {pending && <Spinner />}
            {tc('save')}
          </Button>
        </div>
      </form>
    </section>
  );
}

function MaintenanceCard({
  entry,
}: {
  entry: SettingEntry<'maintenance'> | undefined;
}) {
  const t = useTranslations('console.platform.settings.maintenance');
  const value = entry?.value ?? { enabled: false, message: null };
  const [enabled, setEnabled] = useState(value.enabled);
  const [en, setEn] = useState(value.message?.en ?? '');
  const [am, setAm] = useState(value.message?.am ?? '');
  const { save, errors, general, pending } = useSave('maintenance');
  const needsEnglish = am.trim() !== '' && en.trim() === '';

  return (
    <SettingCard
      icon={Megaphone}
      title={t('title')}
      body={t('body')}
      entry={entry}
      general={general}
      pending={pending}
      onSubmit={() => {
        if (needsEnglish) return;
        const message = en.trim()
          ? { en: en.trim(), ...(am.trim() ? { am: am.trim() } : {}) }
          : null;
        void save({ enabled, message });
      }}
    >
      <ToggleSwitch
        checked={enabled}
        onChange={setEnabled}
        label={t('enabled')}
        showLabel
      />
      <Field
        id="maintenance-en"
        label={t('messageEn')}
        error={
          errors['message.en'] ?? (needsEnglish ? t('enRequired') : undefined)
        }
      >
        <Textarea
          id="maintenance-en"
          className="min-h-20"
          maxLength={300}
          value={en}
          onChange={(e) => setEn(e.target.value)}
          placeholder={t('placeholder')}
        />
      </Field>
      <Field
        id="maintenance-am"
        label={t('messageAm')}
        error={errors['message.am']}
      >
        <Textarea
          id="maintenance-am"
          lang="am"
          className="min-h-20"
          maxLength={300}
          value={am}
          onChange={(e) => setAm(e.target.value)}
        />
      </Field>
    </SettingCard>
  );
}

function SupportCard({
  entry,
}: {
  entry: SettingEntry<'supportContact'> | undefined;
}) {
  const t = useTranslations('console.platform.settings.support');
  const value = entry?.value ?? { email: null, phone: null };
  const [email, setEmail] = useState(value.email ?? '');
  const [phone, setPhone] = useState(value.phone ?? '');
  const { save, errors, general, pending } = useSave('supportContact');

  return (
    <SettingCard
      icon={LifeBuoy}
      title={t('title')}
      body={t('body')}
      entry={entry}
      general={general}
      pending={pending}
      onSubmit={() =>
        void save({
          email: email.trim() || null,
          phone: phone.replace(/\s+/g, '') || null,
        })
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="support-email" label={t('email')} error={errors.email}>
          <Input
            id="support-email"
            type="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="help@lendloop.et"
          />
        </Field>
        <Field
          id="support-phone"
          label={t('phone')}
          hint={t('phoneHint')}
          error={errors.phone}
        >
          <Input
            id="support-phone"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+2519…"
          />
        </Field>
      </div>
    </SettingCard>
  );
}

function VersionCard({
  entry,
}: {
  entry: SettingEntry<'minAppVersion'> | undefined;
}) {
  const t = useTranslations('console.platform.settings.version');
  const value = entry?.value ?? { ios: null, android: null };
  const [ios, setIos] = useState(value.ios ?? '');
  const [android, setAndroid] = useState(value.android ?? '');
  const { save, errors, general, pending } = useSave('minAppVersion');

  return (
    <SettingCard
      icon={Smartphone}
      title={t('title')}
      body={t('body')}
      entry={entry}
      general={general}
      pending={pending}
      onSubmit={() =>
        void save({ ios: ios.trim() || null, android: android.trim() || null })
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id="version-ios"
          label={t('ios')}
          hint={t('hint')}
          error={errors.ios}
        >
          <Input
            id="version-ios"
            inputMode="decimal"
            value={ios}
            onChange={(e) => setIos(e.target.value)}
            placeholder="1.0.0"
          />
        </Field>
        <Field
          id="version-android"
          label={t('android')}
          hint={t('hint')}
          error={errors.android}
        >
          <Input
            id="version-android"
            inputMode="decimal"
            value={android}
            onChange={(e) => setAndroid(e.target.value)}
            placeholder="1.0.0"
          />
        </Field>
      </div>
    </SettingCard>
  );
}
