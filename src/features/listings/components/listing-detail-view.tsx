'use client';

import {
  ArrowLeft,
  CalendarX2,
  MapPin,
  Package,
  Pause,
  Pencil,
  Play,
  Send,
  Trash2,
} from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { ErrorState } from '@/components/common/error-state';
import { Reveal } from '@/components/motion/reveal';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentCommunity } from '@/features/communities/use-current-community';
import { Link, useRouter } from '@/i18n/navigation';
import { useErrorMessage } from '@/lib/api/use-error-message';
import {
  useAvailability,
  useDeleteListing,
  useListing,
  useSaveListing,
} from '../hooks';
import { PhotoGallery } from './photo-gallery';
import { PhotoManager } from './photo-manager';
import { RequestLoanCard } from './request-loan-card';
import { ReportButton } from '@/features/reports/report-button';

export function ListingDetailView({ listingId }: { listingId: string }) {
  const t = useTranslations('listing');
  const format = useFormatter();
  const router = useRouter();
  const errorMessage = useErrorMessage();
  const { me } = useCurrentCommunity();
  const listing = useListing(listingId);
  const availability = useAvailability(listingId);
  const remove = useDeleteListing();
  const save = useSaveListing(listingId);

  if (listing.isPending) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <Skeleton className="aspect-[4/3] rounded-3xl" />
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    );
  }
  if (listing.isError)
    return (
      <ErrorState error={listing.error} onRetry={() => listing.refetch()} />
    );

  const data = listing.data;
  const isOwner = me?.id === data.owner.id;
  const statusAction =
    data.status === 'DRAFT'
      ? { to: 'ACTIVE' as const, label: 'publish', icon: Send }
      : data.status === 'ACTIVE'
        ? { to: 'PAUSED' as const, label: 'pause', icon: Pause }
        : data.status === 'PAUSED'
          ? { to: 'ACTIVE' as const, label: 'resume', icon: Play }
          : null;
  const unavailable = [
    ...(availability.data?.booked ?? []).map((b) => ({
      ...b,
      kind: 'booked' as const,
    })),
    ...(availability.data?.blocked ?? []).map((b) => ({
      ...b,
      kind: 'blocked' as const,
    })),
  ].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const range = (startsAt: string, endsAt: string | null) =>
    endsAt
      ? format.dateTimeRange(new Date(startsAt), new Date(endsAt), {
          dateStyle: 'medium',
          timeStyle: 'short',
        })
      : `${format.dateTime(new Date(startsAt), { dateStyle: 'medium' })} →`;

  return (
    <div className="space-y-6">
      <Link
        href="/rentals"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        {t('back')}
      </Link>
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <div className="min-w-0 space-y-6">
          <Reveal>
            <PhotoGallery photos={data.photos} title={data.title} />
          </Reveal>
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{data.category.name}</Badge>
              <Badge variant="outline">
                {t(`condition.${data.condition}`)}
              </Badge>
              {data.status !== 'ACTIVE' && (
                <Badge variant="destructive">
                  {t(`status.${data.status}`)}
                </Badge>
              )}
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              {data.title}
            </h1>
            {data.description && (
              <p className="leading-relaxed whitespace-pre-line text-muted-foreground">
                {data.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 rounded-2xl border bg-card p-4">
            <Avatar
              name={data.owner.displayName}
              src={data.owner.avatarUrl}
              className="size-11"
            />
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">{t('lentBy')}</p>
              <p className="truncate font-semibold">{data.owner.displayName}</p>
            </div>
          </div>

          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {data.quantity > 1 && (
              <div className="flex items-center gap-2 rounded-xl bg-muted/60 p-3">
                <Package className="size-4 text-muted-foreground" />
                <dt className="sr-only">{t('quantityLabel')}</dt>
                <dd>{t('quantity', { count: data.quantity })}</dd>
              </div>
            )}
            {data.pickupNotes && (
              <div className="flex items-start gap-2 rounded-xl bg-muted/60 p-3 sm:col-span-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <dt className="sr-only">{t('pickup')}</dt>
                <dd>{data.pickupNotes}</dd>
              </div>
            )}
          </dl>

          {unavailable.length > 0 && (
            <section className="space-y-2">
              <h2 className="flex items-center gap-2 font-semibold">
                <CalendarX2 className="size-4 text-muted-foreground" />
                {t('unavailable')}
              </h2>
              <ul className="space-y-1.5 text-sm">
                {unavailable.map((period, i) => (
                  <li
                    key={i}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2"
                  >
                    <span>{range(period.startsAt, period.endsAt)}</span>
                    <Badge
                      variant={
                        period.kind === 'booked' ? 'default' : 'secondary'
                      }
                    >
                      {t(`periodKind.${period.kind}`)}
                    </Badge>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          {isOwner ? (
            <>
              <div className="flex gap-2">
                <Button asChild variant="outline" className="flex-1">
                  <Link href={`/rentals/${data.id}/edit`}>
                    <Pencil />
                    {t('edit')}
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="text-destructive"
                  disabled={remove.isPending}
                  onClick={() => {
                    if (!window.confirm(t('confirmDelete'))) return;
                    remove.mutate(data.id, {
                      onSuccess: () => {
                        toast.success(t('deleted'));
                        router.replace('/rentals');
                      },
                      onError: (e) => toast.error(errorMessage(e)),
                    });
                  }}
                >
                  <Trash2 />
                  <span className="sr-only sm:not-sr-only">{t('delete')}</span>
                </Button>
              </div>
              {statusAction && (
                <div className="space-y-2 rounded-2xl border bg-card p-4">
                  <p className="text-sm text-muted-foreground">
                    {t(`statusHint.${data.status}`)}
                  </p>
                  <Button
                    className="w-full"
                    variant={
                      statusAction.to === 'PAUSED' ? 'outline' : 'default'
                    }
                    disabled={save.isPending}
                    onClick={() =>
                      save.mutate(
                        { status: statusAction.to },
                        {
                          onSuccess: () =>
                            toast.success(t(`statusDone.${statusAction.to}`)),
                          onError: (e) => toast.error(errorMessage(e)),
                        },
                      )
                    }
                  >
                    <statusAction.icon />
                    {t(statusAction.label)}
                  </Button>
                </div>
              )}
              <PhotoManager listing={data} />
            </>
          ) : data.status === 'ACTIVE' ? (
            <RequestLoanCard listing={data} />
          ) : (
            <p className="rounded-2xl border bg-card p-5 text-center text-muted-foreground">
              {t('notAvailable')}
            </p>
          )}
          {!isOwner && (
            <div className="flex justify-end">
              <ReportButton targetType="LISTING" targetId={data.id} />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
