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
import type { ChatMessage, Conversation } from './types';

export function useUnreadMessages() {
  const api = useApi();
  return useQuery({
    queryKey: ['conversations', 'unread'],
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/conversations/unread-count'),
      ) as unknown as { unread: number },
    refetchInterval: 60_000,
  });
}

export function useConversations() {
  const api = useApi();
  return useInfiniteQuery({
    queryKey: ['conversations', 'list'],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrap(
        await api.GET('/api/v1/conversations', {
          params: { query: { limit: 30, cursor: pageParam } },
        }),
      ) as unknown as Page<Conversation>,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

export function useConversation(id: string) {
  const api = useApi();
  return useQuery({
    queryKey: ['conversations', id],
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/conversations/{conversationId}', {
          params: { path: { conversationId: id } },
        }),
      ) as unknown as Conversation,
  });
}

/** Newest first from the API; pages go back in time. */
export function useMessages(conversationId: string) {
  const api = useApi();
  return useInfiniteQuery({
    queryKey: ['messages', conversationId],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrap(
        await api.GET('/api/v1/conversations/{conversationId}/messages', {
          params: {
            path: { conversationId },
            query: { limit: 30, before: pageParam },
          },
        }),
      ) as unknown as Page<ChatMessage>,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

export function useSendMessage(conversationId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: string) =>
      unwrap(
        await api.POST('/api/v1/conversations/{conversationId}/messages', {
          params: { path: { conversationId } },
          body: { body },
        }),
      ) as unknown as ChatMessage,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['messages', conversationId],
      });
      void queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}

export function useMarkConversationRead(conversationId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () =>
      unwrap(
        await api.POST('/api/v1/conversations/{conversationId}/read', {
          params: { path: { conversationId } },
        }),
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['conversations'] }),
  });
}

export function useOpenLoanConversation() {
  const api = useApi();
  return useMutation({
    mutationFn: async (loanId: string) =>
      unwrap(
        await api.POST('/api/v1/loans/{loanId}/conversation', {
          params: { path: { loanId } },
        }),
      ) as unknown as Conversation,
  });
}
