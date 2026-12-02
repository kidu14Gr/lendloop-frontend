'use client';

import {
  Building2,
  Handshake,
  LogOut,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { adminOptions } from '@/features/admin/admin-community';
import { useMe } from '@/features/communities/hooks';
import { Link, useRouter } from '@/i18n/navigation';
import { useAuth } from '@/lib/auth/auth-provider';

/** Header account area: "Sign in" or the avatar menu. */
export function AccountMenu({
  initialSignedIn,
}: {
  initialSignedIn?: boolean;
}) {
  const t = useTranslations('nav');
  const router = useRouter();
  const { status, user, signOut } = useAuth();

  if (
    status === 'loading' ||
    (status === 'signedOut' && initialSignedIn && !user)
  ) {
    return (
      <span
        className="size-9 animate-pulse rounded-full bg-muted"
        aria-hidden
      />
    );
  }
  if (status === 'signedOut' || !user) {
    return (
      <Button asChild size="sm">
        <Link href="/sign-in">{t('signIn')}</Link>
      </Button>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="rounded-full outline-none focus-visible:ring-4 focus-visible:ring-ring/30"
        aria-label={t('profile')}
      >
        <Avatar name={user.displayName} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <div className="px-3 py-2">
          <p className="truncate text-sm font-semibold">{user.displayName}</p>
          <p className="truncate text-xs text-muted-foreground">
            {user.email ?? user.phone}
          </p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/profile">
            <UserRound />
            {t('profile')}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/loans">
            <Handshake />
            {t('loans')}
          </Link>
        </DropdownMenuItem>
        <ConsoleLinks />
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive"
          onSelect={() =>
            void signOut().then(() => {
              router.replace('/');
            })
          }
        >
          <LogOut className="text-destructive" />
          {t('signOut')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Admin consoles, only for people who can open them. */
function ConsoleLinks() {
  const t = useTranslations('nav');
  const me = useMe().data;
  if (!me) return null;
  const superAdmin = me.platformRole === 'SUPER_ADMIN';
  const moderator = superAdmin || adminOptions(me).length > 0;
  if (!moderator) return null;
  return (
    <>
      <DropdownMenuSeparator />
      <DropdownMenuItem asChild>
        <Link href="/admin">
          <ShieldCheck />
          {t('admin')}
        </Link>
      </DropdownMenuItem>
      {superAdmin && (
        <DropdownMenuItem asChild>
          <Link href="/platform">
            <Building2 />
            {t('platform')}
          </Link>
        </DropdownMenuItem>
      )}
    </>
  );
}
