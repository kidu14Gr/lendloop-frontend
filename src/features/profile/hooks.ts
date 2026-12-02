'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { unwrap } from '@/lib/api/errors';
import { useApi } from '@/lib/api/use-api';

export function useUpdateMe() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      displayName?: string;
      bio?: string | null;
      locale?: 'en' | 'am';
      emailNotifications?: boolean;
    }) => unwrap(await api.PATCH('/api/v1/me', { body: input })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['me'] }),
  });
}

export function useRatingSummary(userId: string | undefined) {
  const api = useApi();
  return useQuery({
    queryKey: ['reviews', userId],
    enabled: Boolean(userId),
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/users/{userId}/reviews', {
          params: { path: { userId: userId ?? '' }, query: { limit: 5 } },
        }),
      ) as unknown as {
        summary: { averageRating: number | null; count: number };
        items: {
          id: string;
          rating: number;
          comment: string | null;
          reviewer: { displayName: string };
          as: 'lender' | 'borrower';
        }[];
      },
  });
}

export interface DeviceSession {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  lastUsedAt: string;
  current: boolean;
}

export function useSessions() {
  const api = useApi();
  return useQuery({
    queryKey: ['sessions'],
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/me/sessions'),
      ) as unknown as DeviceSession[],
  });
}

export function useRevokeOtherSessions() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () =>
      unwrap(
        await api.POST('/api/v1/me/sessions/revoke-others'),
      ) as unknown as { revoked: number },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sessions'] }),
  });
}

export function useChangePassword() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      currentPassword?: string;
      newPassword: string;
    }) => unwrap(await api.POST('/api/v1/me/password', { body: input })),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['sessions'] });
      void queryClient.invalidateQueries({ queryKey: ['me'] });
    },
  });
}
