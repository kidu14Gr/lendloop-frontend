import { getTranslations } from 'next-intl/server';
import { Logo } from '@/components/brand/logo';
import { TibebBand } from '@/components/brand/tibeb-band';
import { Link } from '@/i18n/navigation';

export async function SiteFooter() {
  const t = await getTranslations();
  return (
    <footer className="border-t bg-muted/30">
      <TibebBand className="opacity-80" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="space-y-3 lg:col-span-2">
          <Logo />
          <p className="max-w-xs text-muted-foreground">
            {t('footer.tagline')}
          </p>
        </div>
        <nav className="space-y-3 text-sm">
          <p className="font-semibold">{t('footer.product')}</p>
          <ul className="space-y-2 text-muted-foreground">
            <li>
              <Link href="/rentals" className="hover:text-foreground">
                {t('nav.rentals')}
              </Link>
            </li>
            <li>
              <Link href="/share" className="hover:text-foreground">
                {t('nav.share')}
              </Link>
            </li>
            <li>
              <a href="#faq" className="hover:text-foreground">
                {t('landing.nav.faq')}
              </a>
            </li>
          </ul>
        </nav>
        <nav className="space-y-3 text-sm">
          <p className="font-semibold">{t('footer.account')}</p>
          <ul className="space-y-2 text-muted-foreground">
            <li>
              <Link href="/sign-in" className="hover:text-foreground">
                {t('nav.signIn')}
              </Link>
            </li>
            <li>
              <Link href="/sign-up" className="hover:text-foreground">
                {t('nav.signUp')}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <p className="border-t px-4 py-6 text-center text-sm text-muted-foreground">
        {t('footer.rights', { year: new Date().getFullYear() })}
      </p>
    </footer>
  );
}
