import type { Person } from '../listings/types';

export type SharePostType = 'NEED' | 'OFFER';

export interface SharePost {
  id: string;
  communityId: string;
  type: SharePostType;
  title: string;
  body: string | null;
  quantity: number | null;
  neededBy: string | null;
  status: 'OPEN' | 'FULFILLED' | 'EXPIRED' | 'CLOSED';
  expiresAt: string;
  category: { id: string; name: string } | null;
  author: Person;
  activeResponseCount: number;
  createdAt: string;
}

export interface ShareResponse {
  id: string;
  postId: string;
  responder: Person;
  message: string | null;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'WITHDRAWN';
  lentAt: string | null;
  returnedAt: string | null;
  conversationId: string | null;
  createdAt: string;
}

export interface SharePostDetail extends SharePost {
  isMine: boolean;
  responses: ShareResponse[];
}
