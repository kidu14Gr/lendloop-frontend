import { SignInButton, SignedIn, SignedOut, UserButton } from '@clerk/nextjs';
import { useTranslations } from 'next-intl';
import { Logo } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { LanguageToggle } from './language-toggle';
import { ThemeToggle } from './theme-toggle';

/** Top bar on every page: logo, language toggle, theme, account. */
export function SiteHeader({ children }: { children?: React.ReactNode }) {
  const t = useTranslations('nav');
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="shrink-0">
          <Logo />
        </Link>
        <div className="flex-1">{children}</div>
        <LanguageToggle />
        <ThemeToggle />
        <SignedOut>
          <SignInButton>
            <Button size="sm">{t('signIn')}</Button>
          </SignInButton>
        </SignedOut>
        <SignedIn>
          <UserButton />
        </SignedIn>
      </div>
    </header>
  );
}
