import { SharePostView } from '@/features/share/components/share-post-view';

export default async function SharePostPage({
  params,
}: {
  params: Promise<{ postId: string }>;
}) {
  const { postId } = await params;
  return <SharePostView postId={postId} />;
}
