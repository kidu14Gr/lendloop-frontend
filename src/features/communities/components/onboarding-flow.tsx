'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { GlowBackground } from '@/components/brand/glow-background';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from '@/i18n/navigation';
import { useMe } from '../hooks';
import { primaryMembership } from '../types';
import { ApplyForm } from './apply-form';
import { CommunityPicker } from './community-picker';
import { PendingCard, RejectedCard, SuspendedCard } from './status-cards';

const POLL_MS = 15_000;

/**
 * Join flow: pick a community → request to join → wait for approval.
 * While pending it checks every few seconds and moves on by itself once
 * an admin approves.
 */
export function OnboardingFlow() {
  const t = useTranslations('onboarding');
  const router = useRouter();
  const reduce = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reapplying, setReapplying] = useState(false);

  const me = useMe({ refetchInterval: POLL_MS });
  const membership = me.data ? primaryMembership(me.data) : null;

  useEffect(() => {
    if (membership?.status === 'ACTIVE') {
      toast.success(t('welcome', { name: membership.community.name }));
      router.replace('/rentals');
    }
  }, [membership, router, t]);

  let step: React.ReactNode;
  if (me.isPending) {
    step = <Skeleton className="h-72 w-full rounded-3xl" />;
  } else if (membership?.status === 'PENDING') {
    step = (
      <PendingCard
        communityId={membership.community.id}
        name={membership.community.name}
      />
    );
  } else if (membership?.status === 'SUSPENDED') {
    step = <SuspendedCard name={membership.community.name} />;
  } else if (membership?.status === 'REJECTED' && !reapplying) {
    step = (
      <RejectedCard
        communityId={membership.community.id}
        name={membership.community.name}
        onReapply={() => {
          setSelectedId(membership.community.id);
          setReapplying(true);
        }}
      />
    );
  } else if (selectedId) {
    step = (
      <ApplyForm communityId={selectedId} onBack={() => setSelectedId(null)} />
    );
  } else {
    step = <CommunityPicker onSelect={setSelectedId} />;
  }

  const key = me.isPending
    ? 'loading'
    : (membership?.status ?? 'none') + (selectedId ?? '') + String(reapplying);

  return (
    <div className="relative isolate mx-auto max-w-2xl py-4 sm:py-10">
      <GlowBackground className="-mx-40" />
      <div className="mb-8 space-y-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
          {t('title')}
        </h1>
        <p className="mx-auto max-w-lg text-muted-foreground">
          {t('subtitle')}
        </p>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={key}
          initial={{ opacity: 0, y: reduce ? 0 : 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduce ? 0 : -16 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {step}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
