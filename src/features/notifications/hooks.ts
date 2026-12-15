'use client';

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { unwrap } from '@/lib/api/errors';
import { useApi } from '@/lib/api/use-api';
import type { Page } from '../communities/types';
import type {
  AppNotification,
  NotificationPreferences,
  PreferencesChange,
} from './types';

export function useUnreadNotifications() {
  const api = useApi();
  return useQuery({
    queryKey: ['notifications', 'unread'],
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/notifications/unread-count'),
      ) as unknown as { unread: number },
    refetchInterval: 60_000,
  });
}

export function useNotifications() {
  const api = useApi();
  return useInfiniteQuery({
    queryKey: ['notifications', 'list'],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrap(
        await api.GET('/api/v1/notifications', {
          params: { query: { limit: 20, cursor: pageParam } },
        }),
      ) as unknown as Page<AppNotification>,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

export function useMarkNotificationRead() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string | 'all') =>
      id === 'all'
        ? unwrap(await api.POST('/api/v1/notifications/read-all'))
        : unwrap(
            await api.POST('/api/v1/notifications/{notificationId}/read', {
              params: { path: { notificationId: id } },
            }),
          ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

const PREFS_KEY = ['notification-preferences'];

export function useNotificationPreferences() {
  const api = useApi();
  return useQuery({
    queryKey: PREFS_KEY,
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/me/notification-preferences'),
      ) as unknown as NotificationPreferences,
  });
}

/** Saves a change and shows it immediately (rolled back if saving fails). */
export function useUpdateNotificationPreferences() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (change: PreferencesChange) =>
      unwrap(
        await api.PATCH('/api/v1/me/notification-preferences', {
          body: change,
        }),
      ) as unknown as NotificationPreferences,
    onMutate: async (change) => {
      await queryClient.cancelQueries({ queryKey: PREFS_KEY });
      const previous =
        queryClient.getQueryData<NotificationPreferences>(PREFS_KEY);
      if (previous) {
        queryClient.setQueryData<NotificationPreferences>(PREFS_KEY, {
          channels: { ...previous.channels, ...change.channels },
          categories: previous.categories.map((c) => ({
            ...c,
            enabled: { ...c.enabled, ...change.categories?.[c.key] },
          })),
        });
      }
      return { previous };
    },
    onError: (_error, _change, context) => {
      if (context?.previous)
        queryClient.setQueryData(PREFS_KEY, context.previous);
    },
    onSuccess: (saved, change) => {
      queryClient.setQueryData(PREFS_KEY, saved);
      // The email master switch is also `emailNotifications` on /me.
      if (change.channels?.email !== undefined)
        void queryClient.invalidateQueries({ queryKey: ['me'] });
    },
  });
}
