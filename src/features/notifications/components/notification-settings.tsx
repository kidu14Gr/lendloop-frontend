'use client';

import {
  AlarmClock,
  Bell,
  Check,
  Gavel,
  HandHeart,
  type LucideIcon,
  Mail,
  MessageCircle,
  ShieldAlert,
  Smartphone,
  Sparkles,
  UserCheck,
  Wallet,
  Wrench,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ErrorState } from '@/components/common/error-state';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { useErrorMessage } from '@/lib/api/use-error-message';
import { cn } from '@/lib/utils';
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
} from '../hooks';
import type {
  NotificationCategoryKey,
  NotificationChannel,
  PreferencesChange,
} from '../types';
import { useWebPush } from '../use-web-push';

const CHANNELS: { key: NotificationChannel; icon: LucideIcon }[] = [
  { key: 'inApp', icon: Bell },
  { key: 'push', icon: Smartphone },
  { key: 'email', icon: Mail },
];

const CATEGORY_ICONS: Record<NotificationCategoryKey, LucideIcon> = {
  messages: MessageCircle,
  rentals: Wrench,
  reminders: AlarmClock,
  payments: Wallet,
  share: HandHeart,
  community: Sparkles,
  disputes: ShieldAlert,
  membership: UserCheck,
  moderation: Gavel,
};

/**
 * Profile → Notifications: a master switch per channel (in-app, push,
 * email) and, per kind of notification, a switch for each channel.
 */
export function NotificationSettings() {
  const t = useTranslations('notificationSettings');
  const errorMessage = useErrorMessage();
  const prefs = useNotificationPreferences();
  const update = useUpdateNotificationPreferences();
  const push = useWebPush();
  const [savedAt, setSavedAt] = useState(0);

  // "Saved" fades out a moment after the last change.
  useEffect(() => {
    if (!savedAt) return;
    const timer = setTimeout(() => setSavedAt(0), 1800);
    return () => clearTimeout(timer);
  }, [savedAt]);

  // Opened from "Notification settings" (/profile#notifications): scroll here
  // once loaded (the browser can't, the section isn't there on first paint).
  const loaded = Boolean(prefs.data);
  useEffect(() => {
    if (loaded && window.location.hash === '#notifications') {
      document
        .getElementById('notifications')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [loaded]);

  function save(change: PreferencesChange) {
    update.mutate(change, {
      onSuccess: () => setSavedAt(Date.now()),
      onError: (error) => toast.error(errorMessage(error)),
    });
  }

  function enableBrowserPush() {
    push.enable.mutate(undefined, {
      onSuccess: () => toast.success(t('push.browserOn')),
      onError: (error) =>
        toast.error(
          error.message === 'denied'
            ? t('push.blocked')
            : t('push.browserFailed'),
        ),
    });
  }

  return (
    <section
      id="notifications"
      className="scroll-mt-24 space-y-6 rounded-3xl border bg-card p-5 sm:p-6"
    >
      <header className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 text-primary">
          <Bell className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">{t('title')}</h2>
          <p className="text-sm text-muted-foreground">{t('subtitle')}</p>
        </div>
        <AnimatePresence>
          {savedAt > 0 && (
            <motion.span
              key="saved"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-1 text-xs font-medium text-accent"
              role="status"
            >
              <Check className="size-3.5" />
              {t('saved')}
            </motion.span>
          )}
        </AnimatePresence>
      </header>

      {prefs.isError ? (
        <ErrorState error={prefs.error} onRetry={() => prefs.refetch()} />
      ) : !prefs.data ? (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 rounded-2xl" />
          ))}
        </div>
      ) : (
        <>
          {/* Channels */}
          <div className="grid gap-3 sm:grid-cols-3">
            {CHANNELS.map(({ key, icon: Icon }) => {
              const on = prefs.data.channels[key];
              const id = `channel-${key}`;
              return (
                <div
                  key={key}
                  className={cn(
                    'flex flex-col gap-3 rounded-2xl border p-4 transition-colors',
                    on ? 'border-primary/30 bg-primary/5' : 'bg-muted/30',
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={cn(
                        'grid size-9 place-items-center rounded-xl transition-colors',
                        on
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground',
                      )}
                    >
                      <Icon className="size-4.5" />
                    </span>
                    <Switch
                      checked={on}
                      aria-labelledby={id}
                      aria-describedby={`${id}-hint`}
                      onCheckedChange={(checked) => {
                        save({ channels: { [key]: checked } });
                        // Turning push on is a good moment to ask the browser too.
                        if (
                          key === 'push' &&
                          checked &&
                          push.available &&
                          !push.subscribed &&
                          push.permission !== 'denied'
                        ) {
                          enableBrowserPush();
                        }
                      }}
                    />
                  </div>
                  <div>
                    <p id={id} className="font-medium">
                      {t(`channels.${key}.title`)}
                    </p>
                    <p
                      id={`${id}-hint`}
                      className="text-xs leading-relaxed text-muted-foreground"
                    >
                      {t(`channels.${key}.hint`)}
                    </p>
                  </div>
                  {key === 'push' && on && (
                    <BrowserPushStatus
                      available={push.available}
                      subscribed={push.subscribed}
                      blocked={push.permission === 'denied'}
                      pending={push.enable.isPending}
                      onEnable={enableBrowserPush}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Categories */}
          <div>
            <div className="mb-2 hidden items-end gap-4 px-3 sm:flex">
              <p className="flex-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {t('whatTitle')}
              </p>
              <div className="grid w-48 grid-cols-3 text-center text-xs font-medium text-muted-foreground">
                {CHANNELS.map(({ key }) => (
                  <span key={key}>{t(`channels.${key}.short`)}</span>
                ))}
              </div>
            </div>
            <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase sm:hidden">
              {t('whatTitle')}
            </p>
            <ul className="divide-y overflow-hidden rounded-2xl border">
              {prefs.data.categories.map((category) => {
                const Icon = CATEGORY_ICONS[category.key];
                const labelId = `category-${category.key}`;
                return (
                  <li
                    key={category.key}
                    className="flex flex-col gap-3 p-3 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:gap-4"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-foreground/80">
                        <Icon className="size-4.5" />
                      </span>
                      <div className="min-w-0">
                        <p id={labelId} className="text-sm font-medium">
                          {t(`categories.${category.key}.title`)}
                        </p>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {t(`categories.${category.key}.hint`)}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 rounded-xl bg-muted/40 p-2 sm:w-48 sm:bg-transparent sm:p-0">
                      {CHANNELS.map(({ key }) => {
                        const channelLabel = t(`channels.${key}.short`);
                        const masterOff = !prefs.data.channels[key];
                        return (
                          <div
                            key={key}
                            className="flex flex-col items-center gap-1"
                          >
                            <span className="text-[11px] font-medium text-muted-foreground sm:hidden">
                              {channelLabel}
                            </span>
                            {category.available[key] ? (
                              <Switch
                                size="sm"
                                checked={category.enabled[key]}
                                disabled={masterOff}
                                aria-label={`${t(`categories.${category.key}.title`)}: ${channelLabel}`}
                                onCheckedChange={(checked) =>
                                  save({
                                    categories: {
                                      [category.key]: { [key]: checked },
                                    },
                                  })
                                }
                              />
                            ) : (
                              <span
                                className="grid h-6 place-items-center text-muted-foreground/60"
                                title={t('notAvailable')}
                                aria-label={t('notAvailable')}
                              >
                                —
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </li>
                );
              })}
            </ul>
            {CHANNELS.some(({ key }) => !prefs.data.channels[key]) && (
              <p className="mt-2 px-1 text-xs text-muted-foreground">
                {t('masterOffHint')}
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}

function BrowserPushStatus({
  available,
  subscribed,
  blocked,
  pending,
  onEnable,
}: {
  available: boolean;
  subscribed: boolean;
  blocked: boolean;
  pending: boolean;
  onEnable: () => void;
}) {
  const t = useTranslations('notificationSettings.push');
  if (!available) return null;
  if (subscribed)
    return (
      <p className="flex items-center gap-1.5 text-xs font-medium text-accent">
        <Check className="size-3.5" />
        {t('browserActive')}
      </p>
    );
  if (blocked)
    return <p className="text-xs text-destructive">{t('blocked')}</p>;
  return (
    <Button
      size="sm"
      variant="outline"
      className="self-start"
      disabled={pending}
      onClick={onEnable}
    >
      {pending && <Spinner />}
      {t('enableBrowser')}
    </Button>
  );
}
