import { SiteHeader } from '@/components/layout/site-header';

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main className="px-4 py-8 sm:px-6">{children}</main>
    </>
  );
}
