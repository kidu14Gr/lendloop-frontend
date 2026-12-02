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
  CommunityRole,
  MembershipStatus,
  Page,
} from '../communities/types';
import { queryKeys as communityKeys } from '../communities/hooks';
import type {
  AuditLogEntry,
  CommunitySettings,
  CommunityView,
  InviteCodeView,
  LoanStatus,
  MembershipAdminView,
  ModeratedLoan,
  ReportStatus,
  ReportView,
  Stats,
} from './types';

/** Everything cached for one community's console starts with this key. */
export const adminKeys = {
  all: (communityId: string) => ['admin', communityId] as const,
  stats: (c: string) => ['admin', c, 'stats'] as const,
  members: (c: string, f: object) => ['admin', c, 'members', f] as const,
  invites: (c: string) => ['admin', c, 'invites'] as const,
  reports: (c: string, f: object) => ['admin', c, 'reports', f] as const,
  loans: (c: string, f: object) => ['admin', c, 'loans', f] as const,
  audit: (c: string, f: object) => ['admin', c, 'audit', f] as const,
  community: (c: string) => ['admin', c, 'community'] as const,
};

const PAGE = 20;
const path = (communityId: string) => ({ params: { path: { communityId } } });

export function useCommunityStats(communityId: string, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: adminKeys.stats(communityId),
    enabled: Boolean(communityId) && enabled,
    queryFn: async () =>
      unwrap(
        await api.GET(
          '/api/v1/communities/{communityId}/stats',
          path(communityId),
        ),
      ) as unknown as Stats,
  });
}

export function useAdminCommunity(communityId: string) {
  const api = useApi();
  return useQuery({
    queryKey: adminKeys.community(communityId),
    enabled: Boolean(communityId),
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/communities/{communityId}', path(communityId)),
      ) as unknown as CommunityView,
  });
}

export function useMembers(
  communityId: string,
  filters: { status?: MembershipStatus; role?: CommunityRole; q?: string },
) {
  const api = useApi();
  return useInfiniteQuery({
    queryKey: adminKeys.members(communityId, filters),
    enabled: Boolean(communityId),
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrap(
        await api.GET('/api/v1/communities/{communityId}/memberships', {
          params: {
            path: { communityId },
            query: {
              ...filters,
              q: filters.q || undefined,
              limit: PAGE,
              cursor: pageParam,
            } as never,
          },
        }),
      ) as unknown as Page<MembershipAdminView>,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

type MembershipAction =
  | { action: 'approve' }
  | { action: 'reinstate' }
  | { action: 'reject'; reason?: string }
  | { action: 'suspend'; reason?: string }
  | { action: 'role'; role: CommunityRole };

/** Approve / reject / suspend / reinstate / change role. */
export function useMembershipAction(communityId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      membershipId,
      ...input
    }: MembershipAction & { membershipId: string }) => {
      const params = { params: { path: { communityId, membershipId } } };
      const result =
        input.action === 'role'
          ? await api.PATCH(
              '/api/v1/communities/{communityId}/memberships/{membershipId}/role',
              { ...params, body: { role: input.role } } as never,
            )
          : await api.POST(
              `/api/v1/communities/{communityId}/memberships/{membershipId}/${input.action}` as '/api/v1/communities/{communityId}/memberships/{membershipId}/approve',
              {
                ...params,
                body:
                  'reason' in input && input.reason
                    ? { reason: input.reason }
                    : {},
              } as never,
            );
      return unwrap(result) as unknown as MembershipAdminView;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: adminKeys.all(communityId),
      });
      void queryClient.invalidateQueries({ queryKey: communityKeys.me });
    },
  });
}

export function useInviteCodes(communityId: string, includeInactive: boolean) {
  const api = useApi();
  return useQuery({
    queryKey: [...adminKeys.invites(communityId), includeInactive],
    enabled: Boolean(communityId),
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/communities/{communityId}/invite-codes', {
          params: {
            path: { communityId },
            query: { includeInactive } as never,
          },
        }),
      ) as unknown as InviteCodeView[],
  });
}

export function useCreateInviteCode(communityId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: { maxUses?: number; expiresAt?: string }) =>
      unwrap(
        await api.POST('/api/v1/communities/{communityId}/invite-codes', {
          ...path(communityId),
          body,
        } as never),
      ) as unknown as InviteCodeView,
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: adminKeys.invites(communityId),
      }),
  });
}

export function useRevokeInviteCode(communityId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (inviteCodeId: string) =>
      unwrap(
        await api.DELETE(
          '/api/v1/communities/{communityId}/invite-codes/{inviteCodeId}',
          {
            params: { path: { communityId, inviteCodeId } },
          },
        ),
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: adminKeys.invites(communityId),
      }),
  });
}

export function useReports(
  communityId: string,
  filters: { status?: ReportStatus },
) {
  const api = useApi();
  return useInfiniteQuery({
    queryKey: adminKeys.reports(communityId, filters),
    enabled: Boolean(communityId),
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrap(
        await api.GET('/api/v1/communities/{communityId}/reports', {
          params: {
            path: { communityId },
            query: { ...filters, limit: PAGE, cursor: pageParam } as never,
          },
        }),
      ) as unknown as Page<ReportView>,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

type ReportAction =
  | { action: 'review' }
  | { action: 'resolve'; resolution: string; removeContent?: boolean }
  | { action: 'dismiss'; resolution?: string };

export function useReportAction(communityId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      reportId,
      action,
      ...body
    }: ReportAction & { reportId: string }) =>
      unwrap(
        await api.POST(
          `/api/v1/communities/{communityId}/reports/{reportId}/${action}` as '/api/v1/communities/{communityId}/reports/{reportId}/review',
          { params: { path: { communityId, reportId } }, body } as never,
        ),
      ) as unknown as ReportView,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: adminKeys.all(communityId) }),
  });
}

export function useModeratedLoans(
  communityId: string,
  filters: { status?: LoanStatus },
  enabled = true,
) {
  const api = useApi();
  return useInfiniteQuery({
    queryKey: adminKeys.loans(communityId, filters),
    enabled: Boolean(communityId) && enabled,
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrap(
        await api.GET('/api/v1/communities/{communityId}/loans', {
          params: {
            path: { communityId },
            query: { ...filters, limit: PAGE, cursor: pageParam } as never,
          },
        }),
      ) as unknown as Page<ModeratedLoan>,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

export function useResolveDispute(communityId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      loanId,
      ...body
    }: {
      loanId: string;
      outcome: 'RETURNED' | 'CANCELLED';
      note: string;
    }) =>
      unwrap(
        await api.POST(
          '/api/v1/communities/{communityId}/loans/{loanId}/resolve',
          {
            params: { path: { communityId, loanId } },
            body,
          } as never,
        ),
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: adminKeys.all(communityId) }),
  });
}

export interface AuditFilters {
  action?: string;
}

export function useCommunityAuditLog(
  communityId: string,
  filters: AuditFilters,
) {
  const api = useApi();
  return useInfiniteQuery({
    queryKey: adminKeys.audit(communityId, filters),
    enabled: Boolean(communityId),
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrap(
        await api.GET('/api/v1/communities/{communityId}/audit-logs', {
          params: {
            path: { communityId },
            query: {
              action: filters.action || undefined,
              limit: PAGE,
              cursor: pageParam,
            } as never,
          },
        }),
      ) as unknown as Page<AuditLogEntry>,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

export function useUpdateCommunity(communityId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      name?: string;
      description?: string | null;
      city?: string | null;
      settings?: Partial<CommunitySettings>;
      isActive?: boolean;
    }) =>
      unwrap(
        await api.PATCH('/api/v1/communities/{communityId}', {
          ...path(communityId),
          body,
        } as never),
      ) as unknown as CommunityView,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: adminKeys.all(communityId),
      });
      void queryClient.invalidateQueries({ queryKey: communityKeys.me });
      void queryClient.invalidateQueries({ queryKey: ['platform'] });
    },
  });
}
