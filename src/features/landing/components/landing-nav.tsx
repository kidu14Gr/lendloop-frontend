import { getTranslations } from 'next-intl/server';

/** In-page links in the header (desktop). */
export async function LandingNav() {
  const t = await getTranslations('landing.nav');
  return (
    <nav className="hidden items-center justify-center gap-1 md:flex">
      {(['how', 'trust', 'faq'] as const).map((key) => (
        <a
          key={key}
          href={`#${key}`}
          className="rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {t(key)}
        </a>
      ))}
    </nav>
  );
}
