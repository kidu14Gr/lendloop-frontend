import { SiteHeader } from '@/components/layout/site-header';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="grid place-items-center px-4 py-16">{children}</main>
    </>
  );
}
