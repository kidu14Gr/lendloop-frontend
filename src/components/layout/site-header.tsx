import { Show, SignInButton, UserButton } from '@clerk/nextjs';
import { useTranslations } from 'next-intl';
import { Logo } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { LanguageToggle } from './language-toggle';
import { ThemeToggle } from './theme-toggle';

/** Top bar on every page: logo, language toggle, theme, account. */
export function SiteHeader({
  children,
  account,
}: {
  children?: React.ReactNode;
  /** Replaces the default account area (sign-in button / avatar). */
  account?: React.ReactNode;
}) {
  const t = useTranslations('nav');
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-1.5 px-3 sm:gap-4 sm:px-6">
        <Link href="/" className="shrink-0">
          <Logo labelClassName="hidden min-[360px]:inline" />
        </Link>
        <div className="flex-1">{children}</div>
        <LanguageToggle />
        <ThemeToggle />
        {account ?? (
          <>
            <Show when="signed-out">
              <SignInButton>
                <Button size="sm">{t('signIn')}</Button>
              </SignInButton>
            </Show>
            <Show when="signed-in">
              <UserButton />
            </Show>
          </>
        )}
      </div>
    </header>
  );
}
