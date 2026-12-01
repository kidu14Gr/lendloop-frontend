'use client';

import { HandHeart, Wrench } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

const TABS = [
  { href: '/rentals', key: 'rentals', icon: Wrench },
  { href: '/share', key: 'share', icon: HandHeart },
] as const;

/** The two lending flows: Rentals and Neighbor Share. */
export function AppTabs() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  return (
    <nav
      className="flex items-center gap-1 rounded-full bg-muted p-1"
      aria-label="Main"
    >
      {TABS.map(({ href, key, icon: Icon }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
              active
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Icon className="size-4" />
            {t(key)}
          </Link>
        );
      })}
    </nav>
  );
}
