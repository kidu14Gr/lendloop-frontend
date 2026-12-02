'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import * as mock from './mock-data';

/** A query cache pre-filled with sample data and no network refetching. */
function seededClient() {
  const client = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: Infinity,
        retry: false,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        refetchInterval: false,
      },
      mutations: { retry: false },
    },
  });
  const cid = mock.COMMUNITY_ID;
  const seeds: [readonly unknown[], unknown][] = [
    [['me'], mock.mockMe],
    [['categories', 'RENTAL', cid], mock.mockCategories],
    [['categories', 'SHARE', cid], mock.mockCategories],
    [['listings', cid, {}], mock.page(mock.mockListings)],
    [['listings', cid, 'detail', 'l-1'], mock.mockListingDetail],
    [['listings', cid, 'availability', 'l-1'], mock.mockAvailability],
    [
      ['loans', 'list', { role: 'borrower', state: 'open' }],
      mock.page(mock.mockLoans),
    ],
    [['loans', 'detail', 'loan-1'], mock.mockLoanDetail],
    [['loans', 'payments', 'loan-1'], mock.mockPayments],
    [['share', 'list', cid, {}], mock.page(mock.mockSharePosts)],
    [['share', 'detail', 's-3'], mock.mockSharePostDetail],
    [['conversations', 'list'], mock.page(mock.mockConversations)],
    [['conversations', 'conv-1'], mock.mockConversations[0]],
    [['messages', 'conv-1'], mock.page(mock.mockMessages)],
    [['conversations', 'unread'], { unread: 2 }],
    [['notifications', 'unread'], { unread: 2 }],
    [['notifications', 'list'], mock.page(mock.mockNotifications)],
    [['web-push-key'], { publicKey: null }],
    [
      ['reviews', 'u-me'],
      { summary: { averageRating: 4.8, count: 12 }, items: [] },
    ],
  ];
  for (const [key, data] of seeds) client.setQueryData(key, data);
  return client;
}

export function PreviewProviders({ children }: { children: React.ReactNode }) {
  const [client] = useState(seededClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
