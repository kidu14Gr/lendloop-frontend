'use client';

import { useEffect, useRef } from 'react';

/** Calls `onVisible` when the returned ref's element scrolls into view (infinite lists). */
export function useInViewCallback<T extends Element>(
  onVisible: () => void,
  enabled: boolean,
) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) onVisible();
      },
      { rootMargin: '400px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [onVisible, enabled]);
  return ref;
}
