import { ListingEditView } from '@/features/listings/components/listing-edit-view';

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ listingId: string }>;
}) {
  const { listingId } = await params;
  return <ListingEditView listingId={listingId} />;
}
