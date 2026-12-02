import { Logo } from '@/components/brand/logo';
import { Link } from '@/i18n/navigation';
import { hasSession } from '@/lib/auth/server';
import { AccountMenu } from './account-menu';
import { LanguageToggle } from './language-toggle';
import { ThemeToggle } from './theme-toggle';

/** Top bar on every page: logo, language toggle, theme, account. */
export async function SiteHeader({
  children,
  account,
}: {
  children?: React.ReactNode;
  /** Replaces the default account area. */
  account?: React.ReactNode;
}) {
  const signedIn = await hasSession();
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-1.5 px-3 sm:gap-4 sm:px-6">
        <Link href="/" className="shrink-0">
          <Logo labelClassName="hidden min-[360px]:inline" />
        </Link>
        <div className="flex-1">{children}</div>
        <LanguageToggle />
        <ThemeToggle />
        {account ?? <AccountMenu initialSignedIn={signedIn} />}
      </div>
    </header>
  );
}
