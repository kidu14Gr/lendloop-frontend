'use client';

import {
  Ban,
  CircleCheck,
  FileUp,
  Hourglass,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useFormatter, useTranslations } from 'next-intl';
import { useRef } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useErrorMessage } from '@/lib/api/use-error-message';
import {
  useMyMembership,
  useUploadProof,
  useWithdrawApplication,
} from '../hooks';

const PROOF_ACCEPT =
  'image/jpeg,image/png,image/webp,image/heic,application/pdf';
const PROOF_MAX_BYTES = 10 * 1024 * 1024;

/** Optional proof of residence (bill, rental contract…) for the admins to check. */
function ProofUpload({
  communityId,
  hasProof,
}: {
  communityId: string;
  hasProof: boolean;
}) {
  const t = useTranslations('onboarding.pending.proof');
  const errorMessage = useErrorMessage();
  const input = useRef<HTMLInputElement>(null);
  const upload = useUploadProof(communityId);

  function onFile(file: File | undefined) {
    if (input.current) input.current.value = '';
    if (!file) return;
    if (file.size > PROOF_MAX_BYTES) {
      toast.error(t('tooLarge'));
      return;
    }
    upload.mutate(file, {
      onSuccess: () => toast.success(t('done')),
      onError: (e) => toast.error(errorMessage(e)),
    });
  }

  return (
    <div className="rounded-2xl border bg-background/60 p-4 text-left">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            {hasProof && <CircleCheck className="size-4 text-primary" />}
            {hasProof ? t('attached') : t('title')}
          </p>
          <p className="text-xs">{t('hint')}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0"
          disabled={upload.isPending}
          onClick={() => input.current?.click()}
        >
          {upload.isPending ? <Spinner /> : <FileUp />}
          {hasProof ? t('replace') : t('add')}
        </Button>
        <input
          ref={input}
          type="file"
          accept={PROOF_ACCEPT}
          hidden
          aria-label={t('title')}
          onChange={(e) => onFile(e.target.files?.[0])}
        />
      </div>
    </div>
  );
}

function StatusShell({
  icon,
  tone,
  title,
  children,
  pulse = false,
}: {
  icon: React.ReactNode;
  tone: 'primary' | 'destructive' | 'muted';
  title: string;
  children: React.ReactNode;
  pulse?: boolean;
}) {
  const reduce = useReducedMotion();
  const toneClasses = {
    primary: 'bg-primary/12 text-primary',
    destructive: 'bg-destructive/12 text-destructive',
    muted: 'bg-muted text-muted-foreground',
  }[tone];
  return (
    <div className="rounded-3xl border bg-card p-6 text-center shadow-sm sm:p-10">
      <div className="relative mx-auto mb-6 grid size-20 place-items-center">
        {pulse &&
          !reduce &&
          [0, 1].map((i) => (
            <motion.span
              key={i}
              aria-hidden
              className="absolute inset-0 rounded-full bg-primary/20"
              initial={{ scale: 0.8, opacity: 0.7 }}
              animate={{ scale: 1.8, opacity: 0 }}
              transition={{
                duration: 2.4,
                repeat: Infinity,
                delay: i * 1.2,
                ease: 'easeOut',
              }}
            />
          ))}
        <div
          className={`relative grid size-20 place-items-center rounded-full ${toneClasses}`}
        >
          {icon}
        </div>
      </div>
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      <div className="mx-auto mt-3 max-w-md space-y-4 text-muted-foreground">
        {children}
      </div>
    </div>
  );
}

export function PendingCard({
  communityId,
  name,
}: {
  communityId: string;
  name: string;
}) {
  const t = useTranslations('onboarding.pending');
  const format = useFormatter();
  const errorMessage = useErrorMessage();
  const membership = useMyMembership(communityId);
  const withdraw = useWithdrawApplication();
  return (
    <StatusShell
      icon={<Hourglass className="size-8" />}
      tone="primary"
      title={t('title')}
      pulse
    >
      <p>{t('body', { name })}</p>
      {membership.data && (
        <p className="text-sm">
          {t('submitted', {
            date: format.dateTime(new Date(membership.data.createdAt), {
              dateStyle: 'medium',
            }),
          })}
        </p>
      )}
      {membership.data && (
        <ProofUpload
          communityId={communityId}
          hasProof={membership.data.hasProof}
        />
      )}
      <p className="text-xs">{t('checking')}</p>
      <Button
        variant="ghost"
        size="sm"
        disabled={withdraw.isPending}
        onClick={() =>
          withdraw.mutate(communityId, {
            onError: (e) => toast.error(errorMessage(e)),
          })
        }
      >
        {withdraw.isPending && <Spinner />}
        {t('withdraw')}
      </Button>
    </StatusShell>
  );
}

export function RejectedCard({
  communityId,
  name,
  onReapply,
}: {
  communityId: string;
  name: string;
  onReapply: () => void;
}) {
  const t = useTranslations('onboarding.rejected');
  const membership = useMyMembership(communityId);
  return (
    <StatusShell
      icon={<XCircle className="size-8" />}
      tone="destructive"
      title={t('title')}
    >
      <p>{t('body', { name })}</p>
      {membership.data?.rejectionReason && (
        <p className="rounded-xl bg-muted px-4 py-3 text-sm text-foreground">
          {t('reason', { reason: membership.data.rejectionReason })}
        </p>
      )}
      <Button onClick={onReapply}>
        <RotateCcw />
        {t('again')}
      </Button>
    </StatusShell>
  );
}

export function SuspendedCard({ name }: { name: string }) {
  const t = useTranslations('onboarding.suspended');
  return (
    <StatusShell
      icon={<Ban className="size-8" />}
      tone="muted"
      title={t('title')}
    >
      <p>{t('body', { name })}</p>
    </StatusShell>
  );
}
