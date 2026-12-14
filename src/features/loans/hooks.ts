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
import type { LoanAction, LoanDetail, LoanSummary, Payment } from './types';

export function useLoans(filters: {
  role: 'borrower' | 'lender';
  state: 'open' | 'closed';
}) {
  const api = useApi();
  return useInfiniteQuery({
    queryKey: ['loans', 'list', filters],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      unwrap(
        await api.GET('/api/v1/loans', {
          params: { query: { ...filters, limit: 20, cursor: pageParam } },
        }),
      ) as unknown as Page<LoanSummary>,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
}

export function useLoan(loanId: string) {
  const api = useApi();
  return useQuery({
    queryKey: ['loans', 'detail', loanId],
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/loans/{loanId}', {
          params: { path: { loanId } },
        }),
      ) as unknown as LoanDetail,
  });
}

/** approve / reject / cancel / pickup / return / dispute. */
export function useLoanAction(loanId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      action,
      text,
    }: {
      action: LoanAction;
      text?: string;
    }) => {
      const params = { params: { path: { loanId } } };
      const result =
        action === 'approve'
          ? await api.POST('/api/v1/loans/{loanId}/approve', {
              ...params,
              body: { note: text },
            })
          : action === 'pickup'
            ? await api.POST('/api/v1/loans/{loanId}/pickup', {
                ...params,
                body: { note: text },
              })
            : action === 'return'
              ? await api.POST('/api/v1/loans/{loanId}/return', {
                  ...params,
                  body: { note: text },
                })
              : action === 'reject'
                ? await api.POST('/api/v1/loans/{loanId}/reject', {
                    ...params,
                    body: { reason: text },
                  })
                : action === 'cancel'
                  ? await api.POST('/api/v1/loans/{loanId}/cancel', {
                      ...params,
                      body: { reason: text },
                    })
                  : await api.POST('/api/v1/loans/{loanId}/dispute', {
                      ...params,
                      body: { reason: text ?? '' },
                    });
      return unwrap(result) as unknown as LoanDetail;
    },
    onSuccess: (loan) => {
      queryClient.setQueryData(['loans', 'detail', loanId], loan);
      void queryClient.invalidateQueries({ queryKey: ['loans', 'list'] });
      void queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
}

/** Borrower asks for more time; lender approves or declines it. */
export function useLoanExtension(loanId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (
      input:
        | { action: 'request'; endsAt: string; note?: string }
        | { action: 'approve' }
        | { action: 'decline'; reason?: string },
    ) => {
      const params = { params: { path: { loanId } } };
      const result =
        input.action === 'request'
          ? await api.POST('/api/v1/loans/{loanId}/extension', {
              ...params,
              body: { endsAt: input.endsAt, note: input.note },
            })
          : input.action === 'approve'
            ? await api.POST('/api/v1/loans/{loanId}/extension/approve', params)
            : await api.POST('/api/v1/loans/{loanId}/extension/decline', {
                ...params,
                body: { reason: input.reason },
              });
      return unwrap(result) as unknown as LoanDetail;
    },
    onSuccess: (loan) => {
      queryClient.setQueryData(['loans', 'detail', loanId], loan);
      void queryClient.invalidateQueries({ queryKey: ['loans', 'list'] });
      void queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
}

export function usePayments(loanId: string, enabled: boolean) {
  const api = useApi();
  return useQuery({
    queryKey: ['loans', 'payments', loanId],
    enabled,
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/loans/{loanId}/payments', {
          params: { path: { loanId } },
        }),
      ) as unknown as Payment[],
  });
}

export function useRecordPayment(loanId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (
      input:
        | { kind: 'record'; amountMinor: number; note?: string }
        | { kind: 'waive'; note?: string },
    ) =>
      input.kind === 'record'
        ? unwrap(
            await api.POST('/api/v1/loans/{loanId}/payments', {
              params: { path: { loanId } },
              body: { amountMinor: input.amountMinor, note: input.note },
            }),
          )
        : unwrap(
            await api.POST('/api/v1/loans/{loanId}/payments/waive', {
              params: { path: { loanId } },
              body: { note: input.note },
            }),
          ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['loans'] }),
  });
}

export function useReview(loanId: string) {
  const api = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { rating: number; comment?: string }) =>
      unwrap(
        await api.POST('/api/v1/loans/{loanId}/reviews', {
          params: { path: { loanId } },
          body: input,
        }),
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['loans', 'detail', loanId] }),
  });
}
