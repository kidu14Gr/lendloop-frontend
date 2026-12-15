'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../auth/auth-provider';
import { env } from '../env';
import { openEventStream } from './event-stream';

interface NotificationEvent {
  id: string;
  type: string;
  title: string;
  body: string;
  path: string;
  data?: { conversationId?: string };
}

/**
 * Keeps one live connection to the API while signed in and refreshes the
 * affected data when something happens (new message, notification…).
 */
export function RealtimeProvider() {
  const { getToken, status } = useAuth();
  const isSignedIn = status === 'signedIn';
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isSignedIn) return;
    return openEventStream({
      url: `${env.NEXT_PUBLIC_REALTIME_URL ?? env.NEXT_PUBLIC_API_URL}/api/v1/events`,
      getToken,
      onEvent: ({ type, data }) => {
        switch (type) {
          case 'message.created':
          case 'message.deleted': {
            const { conversationId } = data as { conversationId: string };
            void queryClient.invalidateQueries({ queryKey: ['conversations'] });
            void queryClient.invalidateQueries({
              queryKey: ['messages', conversationId],
            });
            break;
          }
          case 'conversation.read':
          case 'conversation.delivered':
          case 'conversation.created':
            void queryClient.invalidateQueries({ queryKey: ['conversations'] });
            break;
          case 'share.response.updated':
            void queryClient.invalidateQueries({ queryKey: ['share'] });
            break;
          case 'notifications.read': {
            // Read on this or another device: update the bell right away.
            const { unread } = data as { unread: number };
            queryClient.setQueryData(['notifications', 'unread'], { unread });
            void queryClient.invalidateQueries({
              queryKey: ['notifications', 'list'],
            });
            break;
          }
          case 'notification.created': {
            const n = data as NotificationEvent;
            void queryClient.invalidateQueries({ queryKey: ['notifications'] });
            if (n.type === 'chat.message') {
              // Already looking at that chat: it gets marked read, no pop-up.
              const id = n.data?.conversationId;
              if (id && window.location.pathname.endsWith(`/messages/${id}`))
                break;
            }
            // Most notifications mean something changed in loans, share or membership.
            if (n.type.startsWith('loan.') || n.type.startsWith('payment.')) {
              void queryClient.invalidateQueries({ queryKey: ['loans'] });
            }
            if (n.type.startsWith('share.'))
              void queryClient.invalidateQueries({ queryKey: ['share'] });
            if (n.type.startsWith('membership.'))
              void queryClient.invalidateQueries({ queryKey: ['me'] });
            toast(n.title, { description: n.body });
            break;
          }
        }
      },
    });
  }, [getToken, isSignedIn, queryClient]);

  return null;
}
