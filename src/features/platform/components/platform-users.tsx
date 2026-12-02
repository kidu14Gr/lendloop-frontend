'use client';

import {
  BadgeCheck,
  Ban,
  Search,
  ShieldCheck,
  ShieldOff,
  Star,
  UserRoundCheck,
  UserRoundX,
  UsersRound,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useDebounced } from '@/hooks/use-debounced';
import { useMe } from '../../communities/hooks';
import type {
  AdminUserDetail,
  PlatformRole,
  UserStatus,
} from '../../admin/types';
import { ConsoleHeading } from '../../admin/console-shell';
import {
  ListSkeleton,
  LoadMore,
  Person,
  ReasonDialog,
  StatusPill,
  TimeAgo,
} from '../../admin/components/widgets';
import {
  usePlatformUser,
  usePlatformUsers,
  useUpdatePlatformUser,
} from '../hooks';

export function PlatformUsers() {
  const t = useTranslations('console.platform.users');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<UserStatus | ''>('');
  const [role, setRole] = useState<PlatformRole | ''>('');
  const [openId, setOpenId] = useState<string | null>(null);
  const search = useDebounced(q.trim(), 300);
  const users = usePlatformUsers({
    q: search || undefined,
    status: status || undefined,
    platformRole: role || undefined,
  });
  const rows = users.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <div className="space-y-5">
      <ConsoleHeading title={t('title')} subtitle={t('subtitle')} />

      <div className="grid gap-3 sm:grid-cols-[1fr_11rem_11rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label={t('search')}
            placeholder={t('searchPlaceholder')}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          aria-label={t('statusFilter')}
          value={status}
          onChange={(e) => setStatus(e.target.value as UserStatus | '')}
        >
          <option value="">{t('allStatuses')}</option>
          <option value="ACTIVE">{t('status.ACTIVE')}</option>
          <option value="SUSPENDED">{t('status.SUSPENDED')}</option>
          <option value="BANNED">{t('status.BANNED')}</option>
        </Select>
        <Select
          aria-label={t('roleFilter')}
          value={role}
          onChange={(e) => setRole(e.target.value as PlatformRole | '')}
        >
          <option value="">{t('allRoles')}</option>
          <option value="USER">{t('role.USER')}</option>
          <option value="SUPER_ADMIN">{t('role.SUPER_ADMIN')}</option>
        </Select>
      </div>

      {users.isError ? (
        <ErrorState error={users.error} onRetry={() => users.refetch()} />
      ) : users.isPending ? (
        <ListSkeleton />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title={t('empty')}
          body={t('emptyBody')}
        />
      ) : (
        <ul className="space-y-2">
          {rows.map((u) => (
            <li
              key={u.id}
              aria-label={u.displayName ?? u.email ?? u.phone ?? u.id}
            >
              <button
                type="button"
                onClick={() => setOpenId(u.id)}
                className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border bg-card p-3 text-left transition-colors hover:border-primary/40 hover:bg-primary/[0.03] focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none sm:p-4"
              >
                <div className="min-w-0 flex-1 basis-56">
                  <Person
                    name={u.displayName}
                    avatarUrl={u.avatarUrl}
                    sub={u.email ?? u.phone ?? undefined}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill status={u.status} />
                  {u.platformRole === 'SUPER_ADMIN' && (
                    <Badge>
                      <ShieldCheck />
                      {t('role.SUPER_ADMIN')}
                    </Badge>
                  )}
                  {u.deleted && <Badge variant="outline">{t('deleted')}</Badge>}
                </div>
                <div className="flex w-full gap-4 text-sm text-muted-foreground sm:w-auto">
                  <span>{t('communitiesCount', { count: u.communities })}</span>
                  <span>
                    {t('lastSeen')} <TimeAgo value={u.lastSeenAt} />
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
      <LoadMore
        hasNextPage={users.hasNextPage}
        isFetchingNextPage={users.isFetchingNextPage}
        fetchNextPage={users.fetchNextPage}
      />

      <Dialog
        open={openId !== null}
        onOpenChange={(open) => !open && setOpenId(null)}
      >
        {openId && <UserDetailDialog userId={openId} />}
      </Dialog>
    </div>
  );
}

type Action =
  { kind: 'status'; value: UserStatus } | { kind: 'role'; value: PlatformRole };

function UserDetailDialog({ userId }: { userId: string }) {
  const t = useTranslations('console.platform.users');
  const user = usePlatformUser(userId);
  const me = useMe().data;
  const update = useUpdatePlatformUser();
  const [action, setAction] = useState<Action | null>(null);
  const u = user.data;
  const title = u?.displayName ?? u?.email ?? t('detailTitle');

  return (
    <DialogContent
      title={title}
      description={u ? (u.email ?? u.phone ?? undefined) : undefined}
    >
      {user.isError ? (
        <ErrorState error={user.error} onRetry={() => user.refetch()} />
      ) : !u ? (
        <div className="space-y-3">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <StatusPill status={u.status} />
            {u.platformRole === 'SUPER_ADMIN' && (
              <Badge>
                <ShieldCheck />
                {t('role.SUPER_ADMIN')}
              </Badge>
            )}
            {u.email && (
              <Badge variant={u.emailVerified ? 'accent' : 'outline'}>
                {u.emailVerified && <BadgeCheck />}
                {u.emailVerified ? t('emailVerified') : t('emailUnverified')}
              </Badge>
            )}
            {u.phone && (
              <Badge variant={u.phoneVerified ? 'accent' : 'outline'}>
                {u.phoneVerified && <BadgeCheck />}
                {u.phoneVerified ? t('phoneVerified') : t('phoneUnverified')}
              </Badge>
            )}
            {u.deletedAt && <Badge variant="outline">{t('deleted')}</Badge>}
          </div>

          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Stat label={t('stats.borrowed')} value={u.stats.loansAsBorrower} />
            <Stat label={t('stats.lent')} value={u.stats.loansAsLender} />
            <Stat label={t('stats.listings')} value={u.stats.activeListings} />
            <Stat label={t('stats.reports')} value={u.stats.reportsAgainst} />
            <Stat
              label={t('stats.rating')}
              value={
                u.stats.averageRating === null ? (
                  '—'
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <Star className="size-4 fill-current text-primary" />
                    {u.stats.averageRating}
                  </span>
                )
              }
              hint={t('stats.reviews', { count: u.stats.reviewCount })}
            />
          </dl>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold">{t('memberships')}</h3>
            {u.memberships.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {t('noMemberships')}
              </p>
            ) : (
              <ul className="space-y-2">
                {u.memberships.map((m) => (
                  <li
                    key={m.community.id}
                    className="flex flex-wrap items-center gap-2 rounded-xl border p-3"
                  >
                    <span className="min-w-0 flex-1 truncate font-medium">
                      {m.community.name}
                    </span>
                    <Badge variant="secondary">
                      {t(`communityRole.${m.role}`)}
                    </Badge>
                    <StatusPill status={m.status} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <p className="text-sm text-muted-foreground">
            {t('joined')} <TimeAgo value={u.createdAt} /> · {t('lastSeen')}{' '}
            <TimeAgo value={u.lastSeenAt} />
          </p>

          {me && me.id !== u.id && !u.deletedAt && (
            <UserActions user={u} onAction={setAction} />
          )}
          {me?.id === u.id && (
            <p className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
              {t('isYou')}
            </p>
          )}
        </div>
      )}

      {u && action && (
        <ReasonDialog
          open
          onOpenChange={(open) => !open && setAction(null)}
          title={t(`confirm.${actionKey(action)}.title`, { name: title })}
          description={t(`confirm.${actionKey(action)}.body`)}
          reasonLabel={t('reason')}
          reasonRequired
          minLength={3}
          confirmLabel={t(`actions.${actionKey(action)}`)}
          destructive={action.kind === 'status' && action.value !== 'ACTIVE'}
          onConfirm={async (reason) => {
            await update.mutateAsync({
              userId: u.id,
              reason,
              ...(action.kind === 'status'
                ? { status: action.value }
                : { platformRole: action.value }),
            });
            toast.success(t(`done.${actionKey(action)}`, { name: title }));
          }}
        />
      )}
    </DialogContent>
  );
}

function actionKey(action: Action): string {
  if (action.kind === 'role')
    return action.value === 'SUPER_ADMIN' ? 'promote' : 'demote';
  return { ACTIVE: 'reactivate', SUSPENDED: 'suspend', BANNED: 'ban' }[
    action.value
  ];
}

function UserActions({
  user,
  onAction,
}: {
  user: AdminUserDetail;
  onAction: (action: Action) => void;
}) {
  const t = useTranslations('console.platform.users.actions');
  return (
    <div className="flex flex-wrap gap-2 border-t pt-4">
      {user.status !== 'ACTIVE' && (
        <Button
          variant="outline"
          onClick={() => onAction({ kind: 'status', value: 'ACTIVE' })}
        >
          <UserRoundCheck />
          {t('reactivate')}
        </Button>
      )}
      {user.status === 'ACTIVE' && (
        <Button
          variant="outline"
          onClick={() => onAction({ kind: 'status', value: 'SUSPENDED' })}
        >
          <UserRoundX />
          {t('suspend')}
        </Button>
      )}
      {user.status !== 'BANNED' && (
        <Button
          variant="outline"
          className="text-destructive"
          onClick={() => onAction({ kind: 'status', value: 'BANNED' })}
        >
          <Ban />
          {t('ban')}
        </Button>
      )}
      {user.platformRole === 'SUPER_ADMIN' ? (
        <Button
          variant="ghost"
          onClick={() => onAction({ kind: 'role', value: 'USER' })}
        >
          <ShieldOff />
          {t('demote')}
        </Button>
      ) : (
        <Button
          variant="ghost"
          onClick={() => onAction({ kind: 'role', value: 'SUPER_ADMIN' })}
        >
          <ShieldCheck />
          {t('promote')}
        </Button>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="rounded-xl bg-muted/60 p-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-lg font-semibold tabular-nums">{value}</dd>
      {hint && <dd className="text-xs text-muted-foreground">{hint}</dd>}
    </div>
  );
}
