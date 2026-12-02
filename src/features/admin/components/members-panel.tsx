'use client';

import { Check, FileText, Search, UsersRound, X } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Segmented } from '@/components/ui/segmented';
import { Select } from '@/components/ui/select';
import { useDebounced } from '@/hooks/use-debounced';
import { useErrorMessage } from '@/lib/api/use-error-message';
import type { CommunityRole, MembershipStatus } from '../../communities/types';
import { useAdminCommunity } from '../admin-community';
import { ConsoleHeading } from '../console-shell';
import { useCommunityStats, useMembers, useMembershipAction } from '../hooks';
import type { MembershipAdminView } from '../types';
import {
  ListSkeleton,
  LoadMore,
  Person,
  ReasonDialog,
  StatusPill,
  TimeAgo,
} from './widgets';

type Tab = 'pending' | 'active' | 'suspended' | 'rejected';
const TAB_STATUS: Record<Tab, MembershipStatus> = {
  pending: 'PENDING',
  active: 'ACTIVE',
  suspended: 'SUSPENDED',
  rejected: 'REJECTED',
};
const ROLES: CommunityRole[] = ['MEMBER', 'MODERATOR', 'ADMIN'];

export function MembersPanel() {
  const t = useTranslations('console.admin.members');
  const params = useSearchParams();
  const initial = params.get('tab');
  // null = automatic: the approval queue when someone is waiting, else members.
  const [chosen, setChosen] = useState<Tab | null>(
    initial && initial in TAB_STATUS ? (initial as Tab) : null,
  );
  const [query, setQuery] = useState('');
  const q = useDebounced(query.trim(), 300);
  const { communityId, can } = useAdminCommunity();
  const stats = useCommunityStats(communityId, can('community.insights.read'));
  const tab: Tab =
    chosen ??
    (stats.data && stats.data.pendingApplications === 0 ? 'active' : 'pending');
  const setTab = setChosen;
  const members = useMembers(communityId, {
    status: TAB_STATUS[tab],
    q: q || undefined,
  });
  const items = members.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-5">
      <ConsoleHeading title={t('title')} subtitle={t('subtitle')} />
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Segmented
          label={t('tabsLabel')}
          value={tab}
          onChange={setTab}
          options={(Object.keys(TAB_STATUS) as Tab[]).map((value) => ({
            value,
            label: t(`tabs.${value}`),
          }))}
        />
        <div className="relative md:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label={t('search')}
            placeholder={t('search')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {members.isError ? (
        <ErrorState error={members.error} onRetry={() => members.refetch()} />
      ) : members.isPending ? (
        <ListSkeleton />
      ) : items.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title={q ? t('emptySearch') : t(`empty.${tab}`)}
        />
      ) : (
        <ul className="space-y-3">
          {items.map((m) => (
            <MemberCard key={m.id} membership={m} />
          ))}
        </ul>
      )}
      <LoadMore
        hasNextPage={members.hasNextPage}
        isFetchingNextPage={members.isFetchingNextPage}
        fetchNextPage={members.fetchNextPage}
      />
    </div>
  );
}

function MemberCard({ membership: m }: { membership: MembershipAdminView }) {
  const t = useTranslations('console.admin.members');
  const tRole = useTranslations('console.admin.roles');
  const errorMessage = useErrorMessage();
  const { me, communityId, can } = useAdminCommunity();
  const action = useMembershipAction(communityId);
  const [dialog, setDialog] = useState<'reject' | 'suspend' | 'role' | null>(
    null,
  );
  const [nextRole, setNextRole] = useState<CommunityRole>(m.role);
  const self = m.user.id === me.id;
  const contact = m.user.email ?? m.user.phone;

  async function run(
    input: Parameters<typeof action.mutateAsync>[0],
    success: string,
  ) {
    await action.mutateAsync(input);
    toast.success(success);
  }
  function quick(
    input: Parameters<typeof action.mutateAsync>[0],
    success: string,
  ) {
    run(input, success).catch((e: unknown) => toast.error(errorMessage(e)));
  }

  return (
    <li
      aria-label={m.user.displayName}
      className="rounded-2xl border bg-card p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Person
          name={m.user.displayName}
          avatarUrl={m.user.avatarUrl}
          sub={contact ?? undefined}
        />
        <div className="flex flex-wrap items-center gap-2">
          {m.status === 'ACTIVE' && (
            <Badge variant="secondary">{tRole(m.role)}</Badge>
          )}
          <StatusPill status={m.status} />
          {self && <Badge variant="outline">{t('you')}</Badge>}
        </div>
      </div>

      <p className="mt-3 text-sm text-muted-foreground">
        {m.status === 'PENDING'
          ? t('applied')
          : m.status === 'ACTIVE'
            ? t('joined')
            : t('updated')}{' '}
        <TimeAgo
          value={
            m.status === 'ACTIVE'
              ? (m.joinedAt ?? m.createdAt)
              : (m.reviewedAt ?? m.createdAt)
          }
        />
      </p>

      {m.status === 'PENDING' && (
        <dl className="mt-3 grid gap-3 rounded-xl bg-muted/50 p-3 text-sm sm:grid-cols-2">
          {m.addressLine !== undefined && (
            <div className="min-w-0">
              <dt className="text-xs font-medium text-muted-foreground">
                {t('address')}
              </dt>
              <dd className="break-words">{m.addressLine || '—'}</dd>
            </div>
          )}
          {m.inviteCode !== undefined && (
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                {t('inviteCode')}
              </dt>
              <dd className="font-mono">{m.inviteCode ?? t('noInviteCode')}</dd>
            </div>
          )}
          {m.applicantNote && (
            <div className="min-w-0 sm:col-span-2">
              <dt className="text-xs font-medium text-muted-foreground">
                {t('note')}
              </dt>
              <dd className="break-words">{m.applicantNote}</dd>
            </div>
          )}
          {m.proofUrl !== undefined && (
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-muted-foreground">
                {t('proof')}
              </dt>
              <dd>
                {m.proofUrl ? (
                  <a
                    href={m.proofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
                  >
                    <FileText className="size-4" />
                    {t('viewProof')}
                  </a>
                ) : (
                  <span className="text-muted-foreground">{t('noProof')}</span>
                )}
              </dd>
            </div>
          )}
        </dl>
      )}
      {m.status === 'REJECTED' && m.rejectionReason && (
        <p className="mt-3 rounded-xl bg-muted/50 p-3 text-sm break-words">
          <span className="font-medium">{t('rejectionReason')}:</span>{' '}
          {m.rejectionReason}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2 empty:hidden">
        {m.status === 'PENDING' && can('members.approve') && (
          <>
            <Button
              size="sm"
              disabled={action.isPending}
              onClick={() =>
                quick(
                  { membershipId: m.id, action: 'approve' },
                  t('approved', { name: m.user.displayName }),
                )
              }
            >
              <Check />
              {t('approve')}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDialog('reject')}
            >
              <X />
              {t('reject')}
            </Button>
          </>
        )}
        {m.status === 'ACTIVE' && can('members.manage') && !self && (
          <>
            <div className="flex items-center gap-2">
              <Select
                aria-label={t('changeRole', { name: m.user.displayName })}
                value={m.role}
                onChange={(e) => {
                  setNextRole(e.target.value as CommunityRole);
                  setDialog('role');
                }}
                className="h-8 w-40 text-sm"
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {tRole(role)}
                  </option>
                ))}
              </Select>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDialog('suspend')}
            >
              {t('suspend')}
            </Button>
          </>
        )}
        {m.status === 'SUSPENDED' && can('members.manage') && (
          <Button
            size="sm"
            disabled={action.isPending}
            onClick={() =>
              quick(
                { membershipId: m.id, action: 'reinstate' },
                t('reinstated', { name: m.user.displayName }),
              )
            }
          >
            {t('reinstate')}
          </Button>
        )}
      </div>

      <ReasonDialog
        open={dialog === 'reject'}
        onOpenChange={(open) => setDialog(open ? 'reject' : null)}
        title={t('rejectTitle', { name: m.user.displayName })}
        description={t('rejectBody')}
        reasonLabel={t('reasonForApplicant')}
        confirmLabel={t('reject')}
        destructive
        onConfirm={(reason) =>
          run(
            {
              membershipId: m.id,
              action: 'reject',
              reason: reason || undefined,
            },
            t('rejected', { name: m.user.displayName }),
          )
        }
      />
      <ReasonDialog
        open={dialog === 'suspend'}
        onOpenChange={(open) => setDialog(open ? 'suspend' : null)}
        title={t('suspendTitle', { name: m.user.displayName })}
        description={t('suspendBody')}
        reasonLabel={t('reasonInternal')}
        confirmLabel={t('suspend')}
        destructive
        onConfirm={(reason) =>
          run(
            {
              membershipId: m.id,
              action: 'suspend',
              reason: reason || undefined,
            },
            t('suspended', { name: m.user.displayName }),
          )
        }
      />
      <ReasonDialog
        open={dialog === 'role'}
        onOpenChange={(open) => setDialog(open ? 'role' : null)}
        title={t('roleTitle', {
          name: m.user.displayName,
          role: tRole(nextRole),
        })}
        description={t(`roleBody.${nextRole}`)}
        confirmLabel={t('roleConfirm')}
        onConfirm={() =>
          run(
            { membershipId: m.id, action: 'role', role: nextRole },
            t('roleChanged', {
              name: m.user.displayName,
              role: tRole(nextRole),
            }),
          )
        }
      />
    </li>
  );
}
