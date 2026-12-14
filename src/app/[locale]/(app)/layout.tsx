import { MaintenanceBanner } from '@/components/layout/maintenance-banner';

/** Signed-in area (protected in proxy.ts). Each section brings its own shell. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MaintenanceBanner />
      {children}
    </>
  );
}
