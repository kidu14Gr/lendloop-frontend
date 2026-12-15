'use client';

import { Check, CheckCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

export type MessageStatusValue = 'sent' | 'delivered' | 'read';

/** Status of my message from the other person's receipts. */
export function messageStatus(
  createdAt: string,
  otherDeliveredAt: string | null | undefined,
  otherReadAt: string | null | undefined,
): MessageStatusValue {
  const at = new Date(createdAt).getTime();
  if (otherReadAt && new Date(otherReadAt).getTime() >= at) return 'read';
  if (otherDeliveredAt && new Date(otherDeliveredAt).getTime() >= at)
    return 'delivered';
  return 'sent';
}

/**
 * ✓ sent · ✓✓ delivered · ✓✓ (green) read.
 * `onBubble`: drawn on my primary-colored bubble (otherwise on the page).
 */
export function MessageStatus({
  status,
  onBubble = false,
  className,
}: {
  status: MessageStatusValue;
  onBubble?: boolean;
  className?: string;
}) {
  const t = useTranslations('chat.status');
  const Icon = status === 'sent' ? Check : CheckCheck;
  return (
    <span
      role="img"
      aria-label={t(status)}
      title={t(status)}
      className={cn(
        'inline-flex shrink-0 transition-colors duration-300',
        status === 'read'
          ? onBubble
            ? 'text-tick-read'
            : 'text-accent'
          : onBubble
            ? 'opacity-70'
            : 'text-muted-foreground',
        className,
      )}
    >
      <Icon className="size-3.5" />
    </span>
  );
}
