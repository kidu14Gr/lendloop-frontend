'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError, unwrap } from '@/lib/api/errors';
import { useApi } from '@/lib/api/use-api';
import type { Community, Me, OwnMembership, Page } from './types';

export const queryKeys = {
  me: ['me'] as const,
  communities: ['communities'] as const,
  myMembership: (communityId: string) =>
    ['memberships', communityId, 'me'] as const,
};

/** The signed-in user, memberships and permissions. */
export function useMe(options: { refetchInterval?: number | false } = {}) {
  const api = useApi();
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => unwrap(await api.GET('/api/v1/me')) as unknown as Me,
    refetchInterval: options.refetchInterval,
  });
}

export function useCommunities() {
  const api = useApi();
  return useQuery({
    queryKey: queryKeys.communities,
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/communities', {
          params: { query: { limit: 50 } },
        }),
      ) as unknown as Page<Community>,
  });
}

export function useMyMembership(communityId: string | undefined) {
  const api = useApi();
  return useQuery({
    queryKey: queryKeys.myMembership(communityId ?? ''),
    enabled: Boolean(communityId),
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/communities/{communityId}/memberships/me', {
          params: { path: { communityId: communityId ?? '' } },
        }),
      ) as unknown as OwnMembership,
  });
}

export function useApplyToCommunity() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      communityId: string;
      addressLine: string;
      applicantNote?: string;
      inviteCode?: string;
    }) => {
      const { communityId, ...body } = input;
      return unwrap(
        await api.POST('/api/v1/communities/{communityId}/memberships', {
          params: { path: { communityId } },
          body,
        }),
      ) as unknown as OwnMembership;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.me }),
  });
}

export function useWithdrawApplication() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (communityId: string) =>
      unwrap(
        await api.DELETE('/api/v1/communities/{communityId}/memberships/me', {
          params: { path: { communityId } },
        }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.me }),
  });
}

/**
 * Proof of residence for a pending application (optional): signed upload URL,
 * PUT the file to storage, then attach it. Replaces an earlier document.
 */
export function useUploadProof(communityId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const path = { communityId };
      const upload = unwrap(
        await api.POST(
          '/api/v1/communities/{communityId}/memberships/me/proof/upload-url',
          {
            params: { path },
            body: { contentType: file.type as never, contentLength: file.size },
          },
        ),
      ) as unknown as {
        key: string;
        url: string;
        headers: Record<string, string>;
      };
      // Browsers set Content-Length themselves.
      const headers = Object.fromEntries(
        Object.entries(upload.headers).filter(
          ([name]) => name.toLowerCase() !== 'content-length',
        ),
      );
      const put = await fetch(upload.url, {
        method: 'PUT',
        headers,
        body: file,
      });
      if (!put.ok) throw new ApiError(put.status, { code: 'UPLOAD_FAILED' });
      return unwrap(
        await api.POST(
          '/api/v1/communities/{communityId}/memberships/me/proof',
          { params: { path }, body: { key: upload.key } },
        ),
      );
    },
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.myMembership(communityId),
      }),
  });
}
