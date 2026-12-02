'use client';

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { unwrap } from '@/lib/api/errors';
import { useApi } from '@/lib/api/use-api';
import type {
  AdminUserDetail,
  AdminUserRow,
  AuditLogEntry,
  CatalogItemAdminView,
  CategoryAdminView,
  CategoryScope,
  CommunityOverviewRow,
  CommunityView,
  PlatformRole,
  PricingPeriod,
  SettingEntry,
  SettingKey,
  SettingsValues,
  Stats,
  Translations,
  UserStatus,
} from '../admin/types';
import type { Page } from '../communities/types';

export const platformKeys = {
  stats: ['platform', 'stats'] as const,
  users: (f: object) => ['platform', 'users', f] as const,
  user: (id: string) => ['platform', 'user', id] as const,
  communities: ['platform', 'communities'] as const,
  categories: ['platform', 'categories'] as const,
  items: ['platform', 'items'] as const,
  settings: ['platform', 'settings'] as const,
  audit: (f: object) => ['platform', 'audit', f] as const,
};

export function usePlatformStats() {
  const api = useApi();
  return useQuery({
    queryKey: platformKeys.stats,
    queryFn: async () =>
      unwrap(await api.GET('/api/v1/admin/stats')) as unknown as Stats,
  });
}

export interface UserFilters {
  q?: string;
  status?: UserStatus;
  platformRole?: PlatformRole;
}

export function usePlatformUsers(filters: UserFilters) {
  const api = useApi();
  return useInfiniteQuery({
    queryKey: platformKeys.users(filters),
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrap(
        await api.GET('/api/v1/admin/users', {
          params: {
            query: {
              ...filters,
              q: filters.q || undefined,
              limit: 20,
              cursor: pageParam,
            } as never,
          },
        }),
      ) as unknown as Page<AdminUserRow>,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

export function usePlatformUser(userId: string | null) {
  const api = useApi();
  return useQuery({
    queryKey: platformKeys.user(userId ?? ''),
    enabled: Boolean(userId),
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/admin/users/{userId}', {
          params: { path: { userId: userId ?? '' } },
        }),
      ) as unknown as AdminUserDetail,
  });
}

export function useUpdatePlatformUser() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      userId,
      ...body
    }: {
      userId: string;
      status?: UserStatus;
      platformRole?: PlatformRole;
      reason: string;
    }) =>
      unwrap(
        await api.PATCH('/api/v1/admin/users/{userId}', {
          params: { path: { userId } },
          body,
        } as never),
      ) as unknown as AdminUserDetail,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['platform'] }),
  });
}

export function usePlatformCommunities() {
  const api = useApi();
  return useQuery({
    queryKey: platformKeys.communities,
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/admin/communities'),
      ) as unknown as CommunityOverviewRow[],
  });
}

export interface CreateCommunityInput {
  name: string;
  slug: string;
  city?: string;
  description?: string;
  settings?: { requireInviteCode?: boolean };
}

export function useCreateCommunity() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: CreateCommunityInput) =>
      unwrap(
        await api.POST('/api/v1/communities', { body } as never),
      ) as unknown as CommunityView,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['platform'] });
      void queryClient.invalidateQueries({ queryKey: ['communities'] });
    },
  });
}

export function usePlatformCategories() {
  const api = useApi();
  return useQuery({
    queryKey: platformKeys.categories,
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/admin/categories'),
      ) as unknown as CategoryAdminView[],
  });
}

export interface CategoryInput {
  slug?: string;
  scope?: CategoryScope;
  translations?: Translations;
  parentId?: string | null;
  icon?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export function useSaveCategory() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...body }: CategoryInput & { id?: string }) =>
      unwrap(
        id
          ? await api.PATCH('/api/v1/admin/categories/{categoryId}', {
              params: { path: { categoryId: id } },
              body,
            } as never)
          : await api.POST('/api/v1/admin/categories', { body } as never),
      ) as unknown as CategoryAdminView,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: platformKeys.categories }),
  });
}

export function usePlatformCatalogItems() {
  const api = useApi();
  return useInfiniteQuery({
    queryKey: platformKeys.items,
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrap(
        await api.GET('/api/v1/admin/catalog-items', {
          params: { query: { limit: 100, cursor: pageParam } as never },
        }),
      ) as unknown as Page<CatalogItemAdminView>,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

export interface CatalogItemInput {
  slug?: string;
  categoryId?: string;
  translations?: Translations;
  suggestedPrice?: {
    amountMinor: number;
    currency: string;
    period: PricingPeriod;
  } | null;
  sortOrder?: number;
  isActive?: boolean;
}

export function useSaveCatalogItem() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...body }: CatalogItemInput & { id?: string }) =>
      unwrap(
        id
          ? await api.PATCH('/api/v1/admin/catalog-items/{catalogItemId}', {
              params: { path: { catalogItemId: id } },
              body,
            } as never)
          : await api.POST('/api/v1/admin/catalog-items', { body } as never),
      ) as unknown as CatalogItemAdminView,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: platformKeys.items }),
  });
}

export function usePlatformSettings() {
  const api = useApi();
  return useQuery({
    queryKey: platformKeys.settings,
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/admin/settings'),
      ) as unknown as SettingEntry[],
  });
}

export function useUpdateSetting() {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      key,
      value,
    }: {
      key: SettingKey;
      value: SettingsValues[SettingKey];
    }) =>
      unwrap(
        await api.PUT('/api/v1/admin/settings/{key}', {
          params: { path: { key } },
          body: { value },
        } as never),
      ) as unknown as SettingEntry,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: platformKeys.settings });
      void queryClient.invalidateQueries({ queryKey: ['settings', 'public'] });
    },
  });
}

export function usePlatformAuditLog(filters: {
  action?: string;
  communityId?: string;
}) {
  const api = useApi();
  return useInfiniteQuery({
    queryKey: platformKeys.audit(filters),
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrap(
        await api.GET('/api/v1/admin/audit-logs', {
          params: {
            query: {
              action: filters.action || undefined,
              communityId: filters.communityId || undefined,
              limit: 20,
              cursor: pageParam,
            } as never,
          },
        }),
      ) as unknown as Page<AuditLogEntry>,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}
