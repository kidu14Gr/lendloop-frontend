export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  body: string | null;
  deleted: boolean;
  createdAt: string;
}

export interface Conversation {
  id: string;
  kind: 'SHARE' | 'LOAN';
  communityId: string;
  context:
    | {
        type: 'share';
        shareResponseId: string;
        postId: string;
        postTitle: string;
        postType: 'NEED' | 'OFFER';
      }
    | {
        type: 'loan';
        loanId: string;
        loanStatus: string;
        listingId: string;
        listingTitle: string;
      }
    | null;
  otherParticipant: {
    id: string;
    displayName: string;
    avatarUrl: string | null;
  } | null;
  otherLastReadAt: string | null;
  otherLastDeliveredAt: string | null;
  lastMessage: ChatMessage | null;
  lastMessageAt: string | null;
  unreadCount: number;
}
