import { setRequestLocale } from 'next-intl/server';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { Faq } from '@/features/landing/components/faq';
import { FinalCta } from '@/features/landing/components/final-cta';
import { Hero } from '@/features/landing/components/hero';
import { HowItWorks } from '@/features/landing/components/how-it-works';
import { ItemsMarquee } from '@/features/landing/components/items-marquee';
import { LandingNav } from '@/features/landing/components/landing-nav';
import { Proverb } from '@/features/landing/components/proverb';
import { TabsShowcase } from '@/features/landing/components/tabs-showcase';
import { TrustGrid } from '@/features/landing/components/trust-grid';

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <SiteHeader>
        <LandingNav />
      </SiteHeader>
      <main className="overflow-x-clip">
        <Hero />
        <TabsShowcase />
        <HowItWorks />
        <ItemsMarquee />
        <TrustGrid />
        <Proverb />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
