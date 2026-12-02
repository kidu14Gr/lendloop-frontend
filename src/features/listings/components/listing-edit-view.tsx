'use client';

import { useTranslations } from 'next-intl';
import { ErrorState } from '@/components/common/error-state';
import { PageHeading } from '@/components/common/page-heading';
import { Skeleton } from '@/components/ui/skeleton';
import { useListing } from '../hooks';
import { ListingForm } from './listing-form';
import { PhotoManager } from './photo-manager';

export function ListingEditView({ listingId }: { listingId: string }) {
  const t = useTranslations('listingForm');
  const listing = useListing(listingId);
  if (listing.isPending)
    return <Skeleton className="mx-auto h-96 max-w-2xl rounded-3xl" />;
  if (listing.isError)
    return (
      <ErrorState error={listing.error} onRetry={() => listing.refetch()} />
    );
  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-2xl">
        <PageHeading title={t('editTitle')} />
        <PhotoManager listing={listing.data} />
      </div>
      <ListingForm listing={listing.data} />
    </div>
  );
}
