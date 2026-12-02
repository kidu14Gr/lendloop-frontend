import { LoanDetailView } from '@/features/loans/components/loan-detail-view';

export default async function LoanPage({
  params,
}: {
  params: Promise<{ loanId: string }>;
}) {
  const { loanId } = await params;
  return <LoanDetailView loanId={loanId} />;
}
