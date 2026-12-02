import { getTranslations } from 'next-intl/server';
import { PageHeading } from '@/components/common/page-heading';
import { ListingForm } from '@/features/listings/components/listing-form';

export default async function NewListingPage() {
  const t = await getTranslations('listingForm');
  return (
    <>
      <div className="mx-auto max-w-2xl">
        <PageHeading title={t('createTitle')} subtitle={t('createSubtitle')} />
      </div>
      <ListingForm />
    </>
  );
}
