import { AppTabs } from '@/components/layout/app-tabs';
import { SiteHeader } from '@/components/layout/site-header';

/** Signed-in area (protected in proxy.ts): header with the two tabs. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader>
        <div className="hidden justify-center md:flex">
          <AppTabs />
        </div>
      </SiteHeader>
      <div className="flex justify-center border-b px-4 py-2 md:hidden">
        <AppTabs />
      </div>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
    </>
  );
}
