'use client';

import { UserButton } from '@clerk/nextjs';
import {
  Bell,
  HandHeart,
  Handshake,
  MessageCircle,
  UserRound,
  Wrench,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useUnreadMessages } from '@/features/chat/hooks';
import { useUnreadNotifications } from '@/features/notifications/hooks';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { CountBadge } from './count-badge';

/** Icon links on the right of the header (desktop). */
export function MemberHeaderActions() {
  const t = useTranslations('nav');
  const messages = useUnreadMessages().data?.unread;
  const notifications = useUnreadNotifications().data?.unread;
  const pathname = usePathname();
  const items = [
    { href: '/loans', label: t('loans'), icon: Handshake },
    {
      href: '/messages',
      label: t('messages'),
      icon: MessageCircle,
      count: messages,
    },
    {
      href: '/notifications',
      label: t('notifications'),
      icon: Bell,
      count: notifications,
    },
  ];
  return (
    <div className="flex items-center gap-0.5">
      {items.map(({ href, label, icon: Icon, count }) => (
        <Link
          key={href}
          href={href}
          aria-label={label}
          title={label}
          className={cn(
            'relative hidden size-10 place-items-center rounded-full transition-colors hover:bg-muted md:grid',
            pathname.startsWith(href) && 'bg-muted text-primary',
          )}
        >
          <Icon className="size-5" />
          <CountBadge count={count} />
        </Link>
      ))}
      {/* Bell stays visible on phones (top right) */}
      <Link
        href="/notifications"
        aria-label={t('notifications')}
        className="relative grid size-10 place-items-center rounded-full hover:bg-muted md:hidden"
      >
        <Bell className="size-5" />
        <CountBadge count={notifications} />
      </Link>
      <div className="ml-1 hidden md:block">
        <UserButton>
          <UserButton.MenuItems>
            <UserButton.Link
              label={t('profile')}
              labelIcon={<UserRound className="size-4" />}
              href="/profile"
            />
          </UserButton.MenuItems>
        </UserButton>
      </div>
    </div>
  );
}

/** Bottom navigation on phones. */
export function MobileTabBar() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const messages = useUnreadMessages().data?.unread;
  const items = [
    { href: '/rentals', label: t('rentals'), icon: Wrench },
    { href: '/share', label: t('shareShort'), icon: HandHeart },
    {
      href: '/messages',
      label: t('messages'),
      icon: MessageCircle,
      count: messages,
    },
    { href: '/loans', label: t('loans'), icon: Handshake },
    { href: '/profile', label: t('profile'), icon: UserRound },
  ];
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="grid grid-cols-5">
        {items.map(({ href, label, icon: Icon, count }) => {
          const active = pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center gap-1 py-2 text-[11px] font-medium transition-colors',
                  active ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                <span className="relative">
                  <Icon
                    className={cn(
                      'size-5 transition-transform',
                      active && 'scale-110',
                    )}
                  />
                  <CountBadge count={count} />
                </span>
                <span className="max-w-full truncate px-1">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
