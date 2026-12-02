import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { GlowBackground } from '@/components/brand/glow-background';
import { Logo } from '@/components/brand/logo';
import { TibebBand } from '@/components/brand/tibeb-band';
import { LanguageToggle } from '@/components/layout/language-toggle';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Link } from '@/i18n/navigation';

const IMAGE = '/images/auth-neighbors.jpg';

/**
 * Sign-in / sign-up / verify / reset. Desktop: the neighbors photo fills the
 * left half (slow zoom, warm gradient, proverb). Phones: the photo becomes a
 * banner that fades into the form.
 */
export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations('auth');
  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden lg:block">
        <Image
          src={IMAGE}
          alt={t('imageAlt')}
          fill
          priority
          sizes="(min-width: 1024px) 52vw, 0px"
          className="animate-kenburns object-cover object-[50%_32%] motion-reduce:animate-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/20" />
        <div className="absolute inset-x-0 top-0 p-8">
          <Link
            href="/"
            className="inline-flex rounded-full bg-black/25 px-4 py-2 text-white backdrop-blur-md"
          >
            <Logo />
          </Link>
        </div>
        <div className="absolute inset-x-0 bottom-0 space-y-4 p-10 text-white xl:p-14">
          <p
            lang="am"
            className="max-w-lg text-4xl leading-tight font-bold text-balance drop-shadow xl:text-5xl"
          >
            ቅርብ ጎረቤት ከሩቅ ዘመድ ይሻላል
          </p>
          <p className="max-w-md text-lg text-white/85">{t('panelQuote')}</p>
          <TibebBand className="mt-6 opacity-90" />
        </div>
      </aside>

      <div className="relative isolate flex min-h-dvh flex-col">
        <GlowBackground className="[mask-image:none] opacity-70" />
        {/* Phones: photo banner fading into the page */}
        <div className="relative h-72 overflow-hidden sm:h-80 lg:hidden">
          <Image
            src={IMAGE}
            alt={t('imageAlt')}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[50%_42%]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-background" />
        </div>
        <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-3 sm:p-5 lg:static">
          <Link
            href="/"
            className="rounded-full bg-black/30 px-3 py-1.5 text-white backdrop-blur-md lg:bg-transparent lg:p-0 lg:text-foreground lg:backdrop-blur-none"
          >
            <Logo className="lg:hidden" />
          </Link>
          <div className="flex items-center gap-1 rounded-full bg-background/80 p-1 backdrop-blur-md lg:bg-transparent lg:p-0">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </header>
        <main className="relative -mt-16 flex flex-1 justify-center px-4 pb-10 sm:-mt-20 lg:mt-0 lg:items-center lg:px-8">
          <div className="w-full max-w-md">{children}</div>
        </main>
      </div>
    </div>
  );
}
