'use client';

import { KeyRound, Laptop, LogOut, Smartphone } from 'lucide-react';
import { useFormatter, useNow, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Spinner } from '@/components/ui/spinner';
import { PasswordInput } from '@/features/auth/components/password-input';
import { fieldErrors, useErrorMessage } from '@/lib/api/use-error-message';
import {
  useChangePassword,
  useRevokeOtherSessions,
  useSessions,
} from '../hooks';

function deviceLabel(userAgent: string | null): {
  label: string;
  mobile: boolean;
} {
  const ua = userAgent ?? '';
  const mobile = /Mobile|Android|iPhone|iPad/i.test(ua);
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /Chrome\//.test(ua)
      ? 'Chrome'
      : /Firefox\//.test(ua)
        ? 'Firefox'
        : /Safari\//.test(ua)
          ? 'Safari'
          : 'Browser';
  const os = /Android/.test(ua)
    ? 'Android'
    : /iPhone|iPad/.test(ua)
      ? 'iOS'
      : /Windows/.test(ua)
        ? 'Windows'
        : /Mac OS/.test(ua)
          ? 'macOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : '';
  return { label: [browser, os].filter(Boolean).join(' · '), mobile };
}

/** Change password + signed-in devices. */
export function SecuritySection({ hasPassword }: { hasPassword: boolean }) {
  const t = useTranslations('security');
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });
  const errorMessage = useErrorMessage();
  const sessions = useSessions();
  const revokeOthers = useRevokeOtherSessions();
  const change = useChangePassword();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const errors = fieldErrors(change.error);

  return (
    <section className="space-y-6 rounded-3xl border bg-card p-5 sm:p-6">
      <h2 className="flex items-center gap-2 font-semibold">
        <KeyRound className="size-4 text-muted-foreground" />
        {t('title')}
      </h2>

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          change.mutate(
            {
              currentPassword: hasPassword ? current : undefined,
              newPassword: next,
            },
            {
              onSuccess: () => {
                toast.success(t('changed'));
                setCurrent('');
                setNext('');
              },
              onError: (err) => toast.error(errorMessage(err)),
            },
          );
        }}
      >
        <p className="text-sm font-medium">
          {hasPassword ? t('change') : t('set')}
        </p>
        {hasPassword && (
          <Field id="current-password" label={t('current')}>
            <PasswordInput
              id="current-password"
              autoComplete="current-password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
            />
          </Field>
        )}
        <Field id="new-password" label={t('new')} error={errors.newPassword}>
          <PasswordInput
            id="new-password"
            autoComplete="new-password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            showStrength
          />
        </Field>
        <Button
          type="submit"
          variant="outline"
          disabled={
            change.isPending || next.length < 8 || (hasPassword && !current)
          }
        >
          {change.isPending && <Spinner />}
          {t('save')}
        </Button>
      </form>

      <div className="space-y-3 border-t pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium">{t('devices')}</p>
          {sessions.data && sessions.data.length > 1 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive"
              disabled={revokeOthers.isPending}
              onClick={() =>
                revokeOthers.mutate(undefined, {
                  onSuccess: (r) =>
                    toast.success(t('revoked', { count: r.revoked })),
                  onError: (e) => toast.error(errorMessage(e)),
                })
              }
            >
              <LogOut />
              {t('signOutOthers')}
            </Button>
          )}
        </div>
        <ul className="space-y-2">
          {sessions.data?.map((s) => {
            const device = deviceLabel(s.userAgent);
            const Icon = device.mobile ? Smartphone : Laptop;
            return (
              <li
                key={s.id}
                className="flex items-center gap-3 rounded-xl border p-3"
              >
                <Icon className="size-5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{device.label}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {format.relativeTime(new Date(s.lastUsedAt), now)}
                    {s.ipAddress ? ` · ${s.ipAddress}` : ''}
                  </p>
                </div>
                {s.current && <Badge variant="accent">{t('thisDevice')}</Badge>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
