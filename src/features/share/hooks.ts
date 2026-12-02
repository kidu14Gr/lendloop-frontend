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
import { useCurrentCommunity } from '../communities/use-current-community';
import type {
  SharePost,
  SharePostDetail,
  SharePostType,
  ShareResponse,
} from './types';

export function useSharePosts(filters: {
  type?: SharePostType;
  author?: 'me';
  q?: string;
}) {
  const api = useApi();
  const { communityId } = useCurrentCommunity();
  return useInfiniteQuery({
    queryKey: ['share', 'list', communityId, filters],
    enabled: Boolean(communityId),
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrap(
        await api.GET('/api/v1/communities/{communityId}/share-posts', {
          params: {
            path: { communityId },
            query: { limit: 20, cursor: pageParam, ...filters },
          },
        }),
      ) as unknown as Page<SharePost>,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

export function useSharePost(postId: string) {
  const api = useApi();
  const { communityId } = useCurrentCommunity();
  return useQuery({
    queryKey: ['share', 'detail', postId],
    enabled: Boolean(communityId),
    queryFn: async () =>
      unwrap(
        await api.GET(
          '/api/v1/communities/{communityId}/share-posts/{postId}',
          { params: { path: { communityId, postId } } },
        ),
      ) as unknown as SharePostDetail,
  });
}

export function useCreateSharePost() {
  const api = useApi();
  const queryClient = useQueryClient();
  const { communityId } = useCurrentCommunity();
  return useMutation({
    mutationFn: async (input: {
      type: SharePostType;
      title: string;
      body?: string;
      categoryId?: string;
      neededBy?: string;
      expiresInHours?: number;
    }) =>
      unwrap(
        await api.POST('/api/v1/communities/{communityId}/share-posts', {
          params: { path: { communityId } },
          body: input,
        }),
      ) as unknown as SharePostDetail,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['share'] }),
  });
}

export function useUpdateSharePost(postId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  const { communityId } = useCurrentCommunity();
  return useMutation({
    mutationFn: async (input: {
      status?: 'FULFILLED' | 'CLOSED';
      extendHours?: number;
    }) =>
      unwrap(
        await api.PATCH(
          '/api/v1/communities/{communityId}/share-posts/{postId}',
          {
            params: { path: { communityId, postId } },
            body: input,
          },
        ),
      ) as unknown as SharePostDetail,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['share'] }),
  });
}

export function useRespond(postId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  const { communityId } = useCurrentCommunity();
  return useMutation({
    mutationFn: async (message?: string) =>
      unwrap(
        await api.POST(
          '/api/v1/communities/{communityId}/share-posts/{postId}/responses',
          {
            params: { path: { communityId, postId } },
            body: message ? { message } : {},
          },
        ),
      ) as unknown as ShareResponse,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['share'] });
      void queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}

export function useResponseAction(postId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  const { communityId } = useCurrentCommunity();
  return useMutation({
    mutationFn: async ({
      responseId,
      action,
      closePost,
    }: {
      responseId: string;
      action: 'accept' | 'decline' | 'withdraw' | 'lent' | 'returned';
      closePost?: boolean;
    }) => {
      const path = { communityId, postId, responseId };
      const result =
        action === 'accept'
          ? await api.POST(
              '/api/v1/communities/{communityId}/share-posts/{postId}/responses/{responseId}/accept',
              {
                params: { path },
                body: { closePost: closePost ?? false },
              },
            )
          : await api.POST(
              '/api/v1/communities/{communityId}/share-posts/{postId}/responses/{responseId}/{action}',
              {
                params: { path: { ...path, action } },
              },
            );
      return unwrap(result) as unknown as ShareResponse;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['share'] }),
  });
}
