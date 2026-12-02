'use client';

import { Copy, Plus, Ticket } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useAdminCommunity } from '../admin-community';
import { ConsoleHeading } from '../console-shell';
import {
  useCreateInviteCode,
  useInviteCodes,
  useRevokeInviteCode,
} from '../hooks';
import type { InviteCodeView } from '../types';
import { ListSkeleton, ReasonDialog, StatusPill } from './widgets';

export function InvitesPanel() {
  const t = useTranslations('console.admin.invites');
  const { communityId } = useAdminCommunity();
  const [showAll, setShowAll] = useState(false);
  const [creating, setCreating] = useState(false);
  const codes = useInviteCodes(communityId, showAll);

  return (
    <div className="space-y-5">
      <ConsoleHeading
        title={t('title')}
        subtitle={t('subtitle')}
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus />
            {t('create')}
          </Button>
        }
      />
      <label className="inline-flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={showAll}
          onChange={(e) => setShowAll(e.target.checked)}
          className="size-4 accent-primary"
        />
        {t('showInactive')}
      </label>

      {codes.isError ? (
        <ErrorState error={codes.error} onRetry={() => codes.refetch()} />
      ) : codes.isPending ? (
        <ListSkeleton rows={2} />
      ) : codes.data.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title={t('empty')}
          body={t('emptyBody')}
          action={
            <Button onClick={() => setCreating(true)}>{t('create')}</Button>
          }
        />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {codes.data.map((code) => (
            <InviteCard key={code.id} code={code} />
          ))}
        </ul>
      )}

      <CreateInviteDialog open={creating} onOpenChange={setCreating} />
    </div>
  );
}

function InviteCard({ code }: { code: InviteCodeView }) {
  const t = useTranslations('console.admin.invites');
  const format = useFormatter();
  const { communityId } = useAdminCommunity();
  const revoke = useRevokeInviteCode(communityId);
  const [confirming, setConfirming] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code.code);
      toast.success(t('copied'));
    } catch {
      toast.error(t('copyFailed'));
    }
  }

  return (
    <li
      aria-label={code.code}
      className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-mono text-2xl font-bold tracking-[0.2em] break-all sm:text-3xl">
            {code.code}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{t('hint')}</p>
        </div>
        <StatusPill status={code.state} />
      </div>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-xs text-muted-foreground">{t('uses')}</dt>
          <dd className="tabular-nums">
            {code.usedCount} / {code.maxUses ?? '∞'}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{t('expires')}</dt>
          <dd>
            {code.expiresAt
              ? format.dateTime(new Date(code.expiresAt), {
                  dateStyle: 'medium',
                })
              : t('never')}
          </dd>
        </div>
      </dl>
      <div className="mt-auto flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => void copy()}>
          <Copy />
          {t('copy')}
        </Button>
        {code.state === 'ACTIVE' && (
          <Button
            size="sm"
            variant="ghost"
            className="text-destructive"
            onClick={() => setConfirming(true)}
          >
            {t('revoke')}
          </Button>
        )}
      </div>
      <ReasonDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t('revokeTitle', { code: code.code })}
        description={t('revokeBody')}
        confirmLabel={t('revoke')}
        destructive
        onConfirm={() =>
          revoke.mutateAsync(code.id).then(() => toast.success(t('revoked')))
        }
      />
    </li>
  );
}

function CreateInviteDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations('console.admin.invites');
  const { communityId } = useAdminCommunity();
  const create = useCreateInviteCode(communityId);
  const [maxUses, setMaxUses] = useState('');
  const [expiry, setExpiry] = useState('');
  const today = new Date().toISOString().slice(0, 10);
  const usesValid =
    !maxUses || (/^\d+$/.test(maxUses) && +maxUses >= 1 && +maxUses <= 10_000);
  const expiryValid = !expiry || expiry >= today;

  return (
    <ReasonDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setMaxUses('');
          setExpiry('');
        }
        onOpenChange(next);
      }}
      title={t('createTitle')}
      description={t('createBody')}
      confirmLabel={t('create')}
      onConfirm={async () => {
        if (!usesValid || !expiryValid) throw new Error(t('invalid'));
        const created = await create.mutateAsync({
          maxUses: maxUses ? Number(maxUses) : undefined,
          // End of the chosen day, local time.
          expiresAt: expiry
            ? new Date(`${expiry}T23:59:59`).toISOString()
            : undefined,
        });
        toast.success(t('created', { code: created.code }));
        setMaxUses('');
        setExpiry('');
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id="invite-max-uses"
          label={t('maxUses')}
          hint={t('maxUsesHint')}
          error={usesValid ? undefined : t('maxUsesInvalid')}
        >
          <Input
            id="invite-max-uses"
            type="number"
            inputMode="numeric"
            min={1}
            max={10000}
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
          />
        </Field>
        <Field
          id="invite-expiry"
          label={t('expiry')}
          hint={t('expiryHint')}
          error={expiryValid ? undefined : t('expiryInvalid')}
        >
          <Input
            id="invite-expiry"
            type="date"
            min={today}
            value={expiry}
            onChange={(e) => setExpiry(e.target.value)}
          />
        </Field>
      </div>
    </ReasonDialog>
  );
}
