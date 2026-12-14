'use client';

import { useFormatter, useNow } from 'next-intl';

/**
 * "3 minutes ago" for things that already happened. `now` only ticks once a
 * minute, so something newer than the last tick (or a server clock slightly
 * ahead of this device) would read "in 20 seconds" — clamp it to "now".
 */
export function useTimeAgo() {
  const format = useFormatter();
  const now = useNow({ updateInterval: 60_000 });
  return (value: string | Date) => {
    const date = new Date(value);
    return format.relativeTime(date > now ? now : date, now);
  };
}
