'use client';

import { useQuery } from '@tanstack/react-query';
import { Megaphone, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { unwrap } from '@/lib/api/errors';
import { useApi } from '@/lib/api/use-api';

interface PublicSettings {
  maintenance?: {
    enabled: boolean;
    message: Record<string, string> | null;
  };
}

const DISMISSED_KEY = 'lendloop.maintenance.dismissed';

/** The super admins' announcement (e.g. planned downtime), until dismissed. */
export function MaintenanceBanner() {
  const t = useTranslations('maintenance');
  const locale = useLocale();
  const api = useApi();
  const settings = useQuery({
    queryKey: ['settings', 'public'],
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/settings/public'),
      ) as unknown as PublicSettings,
    staleTime: 5 * 60_000,
    refetchInterval: 5 * 60_000,
  });
  // Only rendered after the client fetch resolves, so reading storage here
  // can't cause a hydration mismatch.
  const [dismissed, setDismissed] = useState<string | null>(() =>
    typeof window === 'undefined'
      ? null
      : sessionStorage.getItem(DISMISSED_KEY),
  );

  const maintenance = settings.data?.maintenance;
  if (!maintenance?.enabled) return null;
  const messages = maintenance.message ?? {};
  const text =
    messages[locale] ??
    messages.en ??
    Object.values(messages)[0] ??
    t('default');
  if (dismissed === text) return null;

  return (
    <div
      role="status"
      className="flex items-center gap-3 bg-primary px-4 py-2 text-sm text-primary-foreground"
    >
      <Megaphone className="size-4 shrink-0" aria-hidden />
      <p className="min-w-0 flex-1">{text}</p>
      <button
        type="button"
        aria-label={t('dismiss')}
        className="grid size-7 shrink-0 place-items-center rounded-full hover:bg-primary-foreground/15"
        onClick={() => {
          sessionStorage.setItem(DISMISSED_KEY, text);
          setDismissed(text);
        }}
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
