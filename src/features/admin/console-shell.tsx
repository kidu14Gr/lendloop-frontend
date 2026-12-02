'use client';

import type { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

export interface ConsoleNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  count?: number;
  /** Exact match only (the overview page). */
  exact?: boolean;
}

/**
 * Admin consoles: a sticky side menu on desktop, a scrollable pill row on
 * phones. `header` sits above the menu (title + community picker).
 */
export function ConsoleShell({
  id,
  header,
  nav,
  children,
}: {
  id: string;
  header: React.ReactNode;
  nav: ConsoleNavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isActive = (item: ConsoleNavItem) =>
    item.exact
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-6 pb-16 sm:px-6 md:pt-8 lg:grid-cols-[15rem_1fr] lg:gap-10">
      <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <div className="mb-4">{header}</div>
        <nav
          aria-label={id}
          className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:overflow-visible lg:px-0"
        >
          <ul className="flex min-w-max gap-1 lg:min-w-0 lg:flex-col">
            {nav.map((item) => {
              const active = isActive(item);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href as never}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative flex items-center gap-2.5 rounded-full px-4 py-2 text-sm font-medium transition-colors lg:rounded-xl lg:px-3 lg:py-2.5',
                      active
                        ? 'text-primary'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`${id}-nav`}
                        className="absolute inset-0 rounded-full bg-primary/10 lg:rounded-xl"
                        transition={{
                          type: 'spring',
                          bounce: 0.15,
                          duration: 0.4,
                        }}
                      />
                    )}
                    <Icon className="relative size-4 shrink-0" />
                    <span className="relative">{item.label}</span>
                    {!!item.count && (
                      <span className="relative ml-auto rounded-full bg-primary px-1.5 text-xs leading-5 font-semibold text-primary-foreground tabular-nums">
                        {item.count > 99 ? '99+' : item.count}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
      <main className="min-w-0">{children}</main>
    </div>
  );
}

/** Page title row with optional actions on the right. */
export function ConsoleHeading({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0 space-y-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {title}
        </h1>
        {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
