'use client';

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { ApiError, unwrap } from '@/lib/api/errors';
import { useApi } from '@/lib/api/use-api';
import type { Page } from '../communities/types';
import { useCurrentCommunity } from '../communities/use-current-community';
import type {
  Availability,
  CatalogItem,
  CategoryNode,
  ListingDetail,
  ListingFilters,
  ListingSummary,
} from './types';

export function useCategories(scope: 'RENTAL' | 'SHARE') {
  const api = useApi();
  const { communityId } = useCurrentCommunity();
  return useQuery({
    queryKey: ['categories', scope, communityId],
    enabled: Boolean(communityId),
    staleTime: 10 * 60_000,
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/categories', {
          params: { query: { scope, communityId } },
        }),
      ) as unknown as CategoryNode[],
  });
}

export function useListings(filters: ListingFilters) {
  const api = useApi();
  const { communityId } = useCurrentCommunity();
  return useInfiniteQuery({
    queryKey: ['listings', communityId, filters],
    enabled: Boolean(communityId),
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrap(
        await api.GET('/api/v1/communities/{communityId}/listings', {
          params: {
            path: { communityId },
            query: { limit: 24, cursor: pageParam, ...filters },
          },
        }),
      ) as unknown as Page<ListingSummary>,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

export function useListing(listingId: string) {
  const api = useApi();
  const { communityId } = useCurrentCommunity();
  return useQuery({
    queryKey: ['listings', communityId, 'detail', listingId],
    enabled: Boolean(communityId),
    queryFn: async () =>
      unwrap(
        await api.GET(
          '/api/v1/communities/{communityId}/listings/{listingId}',
          {
            params: { path: { communityId, listingId } },
          },
        ),
      ) as unknown as ListingDetail,
  });
}

export function useAvailability(listingId: string) {
  const api = useApi();
  const { communityId } = useCurrentCommunity();
  return useQuery({
    queryKey: ['listings', communityId, 'availability', listingId],
    enabled: Boolean(communityId),
    queryFn: async () =>
      unwrap(
        await api.GET(
          '/api/v1/communities/{communityId}/listings/{listingId}/availability',
          {
            params: { path: { communityId, listingId }, query: {} },
          },
        ),
      ) as unknown as Availability,
  });
}

export function useCatalogSearch(q: string) {
  const api = useApi();
  return useQuery({
    queryKey: ['catalog', q],
    enabled: q.trim().length >= 2,
    staleTime: 5 * 60_000,
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/catalog-items', {
          params: { query: { q: q.trim(), limit: 8 } },
        }),
      ) as unknown as Page<CatalogItem>,
  });
}

export interface ListingInput {
  title: string;
  description?: string | null;
  categoryId: string;
  catalogItemId?: string | null;
  condition: string;
  pricing:
    { type: 'FREE' } | { type: 'PAID'; amountMinor: number; period: string };
  depositMinor?: number | null;
  quantity: number;
  pickupNotes?: string | null;
  status?: string;
}

export function useSaveListing(listingId?: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  const { communityId } = useCurrentCommunity();
  return useMutation({
    mutationFn: async (input: ListingInput | Pick<ListingInput, 'status'>) => {
      const result = listingId
        ? await api.PATCH(
            '/api/v1/communities/{communityId}/listings/{listingId}',
            {
              params: { path: { communityId, listingId } },
              body: input as never,
            },
          )
        : await api.POST('/api/v1/communities/{communityId}/listings', {
            params: { path: { communityId } },
            body: input as never,
          });
      return unwrap(result) as unknown as ListingDetail;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['listings'] }),
  });
}

export function useDeleteListing() {
  const api = useApi();
  const queryClient = useQueryClient();
  const { communityId } = useCurrentCommunity();
  return useMutation({
    mutationFn: async (listingId: string) =>
      unwrap(
        await api.DELETE(
          '/api/v1/communities/{communityId}/listings/{listingId}',
          {
            params: { path: { communityId, listingId } },
          },
        ),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['listings'] }),
  });
}

/** Upload: get a signed URL → PUT the file to storage → confirm with the API. */
export function useUploadPhoto(listingId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  const { communityId } = useCurrentCommunity();
  return useMutation({
    mutationFn: async (file: File) => {
      const path = { communityId, listingId };
      const upload = unwrap(
        await api.POST(
          '/api/v1/communities/{communityId}/listings/{listingId}/photos/upload-url',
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
          '/api/v1/communities/{communityId}/listings/{listingId}/photos',
          {
            params: { path },
            body: { key: upload.key },
          },
        ),
      );
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['listings'] }),
  });
}

export function useDeletePhoto(listingId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  const { communityId } = useCurrentCommunity();
  return useMutation({
    mutationFn: async (photoId: string) =>
      unwrap(
        await api.DELETE(
          '/api/v1/communities/{communityId}/listings/{listingId}/photos/{photoId}',
          {
            params: { path: { communityId, listingId, photoId } },
          },
        ),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['listings'] }),
  });
}

export function useRequestLoan(listingId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  const { communityId } = useCurrentCommunity();
  return useMutation({
    mutationFn: async (input: {
      startsAt: string;
      endsAt: string;
      quantity: number;
      message?: string;
    }) =>
      unwrap(
        await api.POST(
          '/api/v1/communities/{communityId}/listings/{listingId}/loans',
          {
            params: { path: { communityId, listingId } },
            body: input,
          },
        ),
      ) as unknown as { id: string },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['loans'] }),
  });
}
