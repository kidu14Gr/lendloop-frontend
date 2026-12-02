import { ListingDetailView } from '@/features/listings/components/listing-detail-view';

export default async function ListingPage({
  params,
}: {
  params: Promise<{ listingId: string }>;
}) {
  const { listingId } = await params;
  return <ListingDetailView listingId={listingId} />;
}
