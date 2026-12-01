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
import type { AppNotification } from './types';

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
