'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { unwrap } from '@/lib/api/errors';
import { useApi } from '@/lib/api/use-api';

const noopSubscribe = () => () => {};

function base64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padded = (base64 + '='.repeat((4 - (base64.length % 4)) % 4))
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const raw = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

/**
 * Browser push: available when the browser supports it and the API has VAPID
 * keys configured. `enable()` asks permission, subscribes and registers the
 * subscription with the API.
 */
export function useWebPush() {
  const api = useApi();
  // false on the server, the real answer in the browser (no hydration mismatch).
  const supported = useSyncExternalStore(
    noopSubscribe,
    () =>
      'serviceWorker' in navigator &&
      'PushManager' in window &&
      'Notification' in window,
    () => false,
  );
  const [subscribed, setSubscribed] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>(() =>
    typeof Notification === 'undefined' ? 'default' : Notification.permission,
  );
  const key = useQuery({
    queryKey: ['web-push-key'],
    staleTime: Infinity,
    queryFn: async () =>
      unwrap(
        await api.GET('/api/v1/notifications/web-push/public-key'),
      ) as unknown as { publicKey: string | null },
  });

  useEffect(() => {
    if (!supported) return;
    void navigator.serviceWorker
      .getRegistration('/sw.js')
      .then(async (registration) => {
        setSubscribed(
          Boolean(await registration?.pushManager.getSubscription()),
        );
      });
  }, [supported]);

  const enable = useMutation({
    mutationFn: async () => {
      const publicKey = key.data?.publicKey;
      if (!publicKey) throw new Error('not configured');
      const answer = await Notification.requestPermission();
      setPermission(answer);
      if (answer !== 'granted') throw new Error('denied');
      const registration = await navigator.serviceWorker.register('/sw.js');
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: base64ToUint8Array(publicKey),
      });
      const json = subscription.toJSON() as {
        endpoint: string;
        keys: { p256dh: string; auth: string };
      };
      unwrap(
        await api.POST('/api/v1/me/devices', {
          body: { platform: 'WEB', subscription: json },
        }),
      );
      setSubscribed(true);
    },
  });

  return {
    available: supported && Boolean(key.data?.publicKey),
    subscribed,
    /** 'denied' means the user blocked notifications in browser settings. */
    permission,
    enable,
  };
}
