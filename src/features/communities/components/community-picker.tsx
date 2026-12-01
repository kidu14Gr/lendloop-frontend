'use client';

import { ChevronRight, KeyRound, MapPin, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useErrorMessage } from '@/lib/api/use-error-message';
import { useCommunities } from '../hooks';

export function CommunityPicker({
  onSelect,
}: {
  onSelect: (id: string) => void;
}) {
  const t = useTranslations();
  const errorMessage = useErrorMessage();
  const communities = useCommunities();

  if (communities.isPending) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-24 w-full rounded-2xl" />
        ))}
      </div>
    );
  }
  if (communities.isError) {
    return (
      <div className="rounded-2xl border bg-card p-8 text-center">
        <p className="text-muted-foreground">
          {errorMessage(communities.error)}
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => communities.refetch()}
        >
          {t('common.retry')}
        </Button>
      </div>
    );
  }
  const items = communities.data.items.filter((c) => c.isActive);
  if (!items.length) {
    return (
      <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
        {t('onboarding.empty')}
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold tracking-wider text-muted-foreground uppercase">
        {t('onboarding.communities')}
      </p>
      <ul className="space-y-3">
        {items.map((community) => (
          <li key={community.id}>
            <button
              type="button"
              onClick={() => onSelect(community.id)}
              className="group flex w-full items-center gap-4 rounded-2xl border bg-card p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none sm:p-5"
            >
              <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/12 text-lg font-bold text-primary">
                {community.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-semibold">{community.name}</p>
                  {community.settings.requireInviteCode && (
                    <Badge variant="secondary">
                      <KeyRound />
                      {t('onboarding.inviteOnly')}
                    </Badge>
                  )}
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                  {community.city && (
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3.5" />
                      {community.city}
                    </span>
                  )}
                  {community.memberCount !== undefined && (
                    <span className="flex items-center gap-1">
                      <Users className="size-3.5" />
                      {t('onboarding.members', {
                        count: community.memberCount,
                      })}
                    </span>
                  )}
                </p>
              </div>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
