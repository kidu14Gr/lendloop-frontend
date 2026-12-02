/**
 * Sample data for the development preview harness (/dev/preview/*).
 * Never used in production.
 */
const CID = '00000000-0000-7000-8000-000000000001';
const ME = { id: 'u-me', displayName: 'Kidus Tesfaye', avatarUrl: null };
const ALMAZ = { id: 'u-almaz', displayName: 'Almaz Bekele', avatarUrl: null };
const DAWIT = { id: 'u-dawit', displayName: 'Dawit Haile', avatarUrl: null };

const photo = (hue: number, label: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},55%,62%)"/><stop offset="1" stop-color="hsl(${hue + 40},50%,40%)"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><text x="200" y="170" font-size="90" text-anchor="middle">${label}</text></svg>`,
  )}`;

// Anchored to the start of the hour so server and browser render the same text.
const BASE = Math.floor(Date.now() / 3_600_000) * 3_600_000;
const day = (n: number) => new Date(BASE + n * 86_400_000).toISOString();

export const mockMe = {
  ...ME,
  email: 'kidus@example.com',
  phone: null,
  bio: 'Happy to lend tools on weekends.',
  locale: 'en',
  platformRole: 'USER',
  emailNotifications: true,
  permissions: [],
  memberships: [
    {
      community: { id: CID, name: 'Bole Neighbors', slug: 'bole' },
      role: 'ADMIN',
      status: 'ACTIVE',
      permissions: [
        'community.read',
        'listings.create',
        'loans.request',
        'share_posts.create',
        'chat.use',
        'reports.create',
      ],
    },
  ],
};

export const mockCategories = [
  {
    id: 'c-tools',
    slug: 'tools',
    scope: 'RENTAL',
    name: 'Tools',
    description: null,
    icon: 'wrench',
    children: [
      {
        id: 'c-power',
        slug: 'power-tools',
        scope: 'RENTAL',
        name: 'Power tools',
        description: null,
        icon: null,
        children: [],
      },
    ],
  },
  {
    id: 'c-events',
    slug: 'events',
    scope: 'BOTH',
    name: 'Events & gatherings',
    description: null,
    icon: null,
    children: [],
  },
  {
    id: 'c-kitchen',
    slug: 'kitchen',
    scope: 'BOTH',
    name: 'Kitchen',
    description: null,
    icon: null,
    children: [],
  },
  {
    id: 'c-garden',
    slug: 'garden',
    scope: 'RENTAL',
    name: 'Garden & yard',
    description: null,
    icon: null,
    children: [],
  },
  {
    id: 'c-electronics',
    slug: 'electronics',
    scope: 'RENTAL',
    name: 'Electronics',
    description: null,
    icon: null,
    children: [],
  },
];

const listing = (
  id: string,
  title: string,
  hue: number,
  emoji: string,
  pricing: object,
  owner = ALMAZ,
  category = { id: 'c-power', name: 'Power tools' },
) => ({
  id,
  title,
  status: 'ACTIVE',
  condition: 'GOOD',
  pricing,
  depositMinor: null,
  currency: 'ETB',
  quantity: 1,
  category,
  owner,
  coverPhotoUrl: photo(hue, emoji),
  createdAt: day(-2),
});

export const mockListings = [
  listing('l-1', 'Bosch electric drill (650 W)', 20, '🔧', {
    type: 'PAID',
    amountMinor: 30000,
    currency: 'ETB',
    period: 'DAY',
  }),
  listing(
    'l-2',
    'Event tent 5×10 m — fits 50 guests',
    160,
    '⛺',
    { type: 'PAID', amountMinor: 400000, currency: 'ETB', period: 'DAY' },
    DAWIT,
    { id: 'c-events', name: 'Events & gatherings' },
  ),
  listing('l-3', 'Extension ladder 6 m', 200, '🪜', { type: 'FREE' }, ME, {
    id: 'c-tools',
    name: 'Tools',
  }),
  listing(
    'l-4',
    'Large cooking pot (100 L) for holidays',
    30,
    '🍲',
    { type: 'PAID', amountMinor: 30000, currency: 'ETB', period: 'DAY' },
    DAWIT,
    { id: 'c-kitchen', name: 'Kitchen' },
  ),
  listing(
    'l-5',
    'Projector + screen',
    260,
    '📽️',
    { type: 'PAID', amountMinor: 120000, currency: 'ETB', period: 'DAY' },
    ALMAZ,
    { id: 'c-electronics', name: 'Electronics' },
  ),
  listing(
    'l-6',
    'Lawn mower',
    100,
    '🌿',
    { type: 'PAID', amountMinor: 6000, currency: 'ETB', period: 'HOUR' },
    ALMAZ,
    { id: 'c-garden', name: 'Garden & yard' },
  ),
];

export const mockListingDetail = {
  ...mockListings[0],
  communityId: CID,
  description:
    'Corded Bosch drill with a set of wood, metal and masonry bits. Works great on Addis concrete walls.',
  language: 'en',
  pickupNotes: 'Evenings after 6pm, near Edna Mall.',
  catalogItemId: null,
  depositMinor: 100000,
  photos: [
    { id: 'p1', url: photo(20, '🔧'), width: null, height: null, sortOrder: 0 },
    { id: 'p2', url: photo(40, '🪛'), width: null, height: null, sortOrder: 1 },
    { id: 'p3', url: photo(0, '🧰'), width: null, height: null, sortOrder: 2 },
  ],
  blockedPeriods: [],
  updatedAt: day(-1),
};

export const mockAvailability = {
  quantity: 1,
  blocked: [{ startsAt: day(9), endsAt: day(11) }],
  booked: [{ startsAt: day(3), endsAt: day(5), quantity: 1 }],
};

const loanBase = {
  communityId: CID,
  quantity: 1,
  listing: {
    id: 'l-1',
    title: 'Bosch electric drill (650 W)',
    coverPhotoUrl: photo(20, '🔧'),
  },
  pricing: { type: 'PAID', amountMinor: 30000, currency: 'ETB', period: 'DAY' },
  depositMinor: 100000,
  currency: 'ETB',
  createdAt: day(-1),
};

export const mockLoans = [
  {
    ...loanBase,
    id: 'loan-1',
    status: 'APPROVED',
    myRole: 'borrower',
    allowedActions: ['cancel'],
    startsAt: day(1),
    endsAt: day(4),
    borrower: ME,
    lender: ALMAZ,
    totalMinor: 90000,
    paymentStatus: 'PENDING',
    amountPaidMinor: 0,
  },
  {
    ...loanBase,
    id: 'loan-2',
    status: 'REQUESTED',
    myRole: 'borrower',
    allowedActions: ['cancel'],
    startsAt: day(6),
    endsAt: day(7),
    borrower: ME,
    lender: DAWIT,
    totalMinor: 400000,
    paymentStatus: 'NOT_REQUIRED',
    amountPaidMinor: 0,
    listing: {
      id: 'l-2',
      title: 'Event tent 5×10 m — fits 50 guests',
      coverPhotoUrl: photo(160, '⛺'),
    },
  },
  {
    ...loanBase,
    id: 'loan-3',
    status: 'OVERDUE',
    myRole: 'borrower',
    allowedActions: ['dispute'],
    startsAt: day(-5),
    endsAt: day(-1),
    borrower: ME,
    lender: DAWIT,
    totalMinor: 120000,
    paymentStatus: 'PAID',
    amountPaidMinor: 120000,
    listing: {
      id: 'l-5',
      title: 'Projector + screen',
      coverPhotoUrl: photo(260, '📽️'),
    },
  },
];

export const mockLoanDetail = {
  ...mockLoans[0],
  myRole: 'lender',
  allowedActions: ['cancel', 'pickup'],
  borrower: DAWIT,
  lender: ME,
  amountPaidMinor: 50000,
  borrowerMessage:
    'Need it to hang shelves this weekend. I can pick it up Friday evening.',
  rejectionReason: null,
  decidedAt: day(-0.5),
  pickedUpAt: null,
  returnedAt: null,
  cancelledAt: null,
  counterpartPhone: '+251911000002',
  events: [
    {
      id: 'e1',
      fromStatus: null,
      toStatus: 'REQUESTED',
      actor: { id: DAWIT.id, displayName: DAWIT.displayName },
      note: null,
      createdAt: day(-1),
    },
    {
      id: 'e2',
      fromStatus: 'REQUESTED',
      toStatus: 'APPROVED',
      actor: { id: ME.id, displayName: ME.displayName },
      note: 'Pick up after 6pm',
      createdAt: day(-0.5),
    },
  ],
  reviews: { mine: null, theirs: null },
};

export const mockPayments = [
  {
    id: 'pay-1',
    amountMinor: 50000,
    currency: 'ETB',
    status: 'PAID',
    paidAt: day(-0.2),
    note: 'telebirr',
    createdAt: day(-0.2),
  },
];

export const mockSharePosts = [
  {
    id: 's-1',
    communityId: CID,
    type: 'NEED',
    title: 'Big cooking pot for Saturday’s gathering',
    body: 'Hosting family for Timket — need a large pot for a day.',
    quantity: 1,
    neededBy: day(3),
    status: 'OPEN',
    expiresAt: day(2),
    category: { id: 'c-kitchen', name: 'Kitchen' },
    author: DAWIT,
    activeResponseCount: 2,
    createdAt: day(-0.1),
  },
  {
    id: 's-2',
    communityId: CID,
    type: 'OFFER',
    title: 'I can lend 10 plastic chairs',
    body: 'Available most weekends. Just ask!',
    quantity: 10,
    neededBy: null,
    status: 'OPEN',
    expiresAt: day(5),
    category: { id: 'c-events', name: 'Events & gatherings' },
    author: ALMAZ,
    activeResponseCount: 0,
    createdAt: day(-0.4),
  },
  {
    id: 's-3',
    communityId: CID,
    type: 'NEED',
    title: 'ጀበና ያለው ሰው አለ? ለቡና ሥነ ሥርዓት',
    body: null,
    quantity: null,
    neededBy: null,
    status: 'OPEN',
    expiresAt: day(1),
    category: null,
    author: ME,
    activeResponseCount: 1,
    createdAt: day(-1),
  },
];

export const mockSharePostDetail = {
  ...mockSharePosts[2],
  isMine: true,
  responses: [
    {
      id: 'r-1',
      postId: 's-3',
      responder: ALMAZ,
      message: 'I have one! Come by after 5.',
      status: 'PENDING',
      lentAt: null,
      returnedAt: null,
      conversationId: 'conv-1',
      createdAt: day(-0.5),
    },
    {
      id: 'r-2',
      postId: 's-3',
      responder: DAWIT,
      message: 'Mine is small but works.',
      status: 'ACCEPTED',
      lentAt: day(-0.2),
      returnedAt: null,
      conversationId: 'conv-2',
      createdAt: day(-0.6),
    },
  ],
};

const message = (
  id: string,
  senderId: string,
  body: string,
  minutesAgo: number,
) => ({
  id,
  conversationId: 'conv-1',
  senderId,
  body,
  deleted: false,
  createdAt: new Date(BASE - minutesAgo * 60_000).toISOString(),
});

export const mockMessages = [
  message('m-5', ME.id, 'Perfect, see you at 5:30. Thank you! 🙏', 2),
  message(
    'm-4',
    ALMAZ.id,
    'Yes, it’s clean and ready. Ring the bell at the blue gate.',
    5,
  ),
  message('m-3', ME.id, 'Great! Is today evening okay?', 9),
  message('m-2', ALMAZ.id, 'I have one! Come by after 5.', 30),
  message('m-1', ME.id, 'ጀበና ያለው ሰው አለ? ለቡና ሥነ ሥርዓት', 60 * 26),
];

export const mockConversations = [
  {
    id: 'conv-1',
    kind: 'SHARE',
    communityId: CID,
    context: {
      type: 'share',
      shareResponseId: 'r-1',
      postId: 's-3',
      postTitle: 'ጀበና ያለው ሰው አለ?',
      postType: 'NEED',
    },
    otherParticipant: ALMAZ,
    otherLastReadAt: new Date(BASE).toISOString(),
    lastMessage: mockMessages[0],
    lastMessageAt: mockMessages[0]!.createdAt,
    unreadCount: 0,
  },
  {
    id: 'conv-2',
    kind: 'LOAN',
    communityId: CID,
    context: {
      type: 'loan',
      loanId: 'loan-1',
      loanStatus: 'APPROVED',
      listingId: 'l-1',
      listingTitle: 'Bosch electric drill (650 W)',
    },
    otherParticipant: DAWIT,
    otherLastReadAt: null,
    lastMessage: {
      ...mockMessages[1],
      conversationId: 'conv-2',
      senderId: DAWIT.id,
      body: 'Can I pick it up Friday?',
    },
    lastMessageAt: day(-0.05),
    unreadCount: 2,
  },
];

export const mockNotifications = [
  {
    id: 'n-1',
    type: 'loan.requested',
    title: 'New request for Bosch electric drill',
    body: 'Dawit wants to borrow Bosch electric drill.',
    path: '/loans/loan-1',
    data: {},
    read: false,
    createdAt: day(-0.02),
  },
  {
    id: 'n-2',
    type: 'share.response.created',
    title: 'Almaz responded to your post',
    body: 'ጀበና ያለው ሰው አለ?',
    path: '/share/s-3',
    data: {},
    read: false,
    createdAt: day(-0.3),
  },
  {
    id: 'n-3',
    type: 'membership.approved',
    title: 'Welcome to Bole Neighbors!',
    body: 'Your membership was approved.',
    path: '/rentals',
    data: {},
    read: true,
    createdAt: day(-3),
  },
];

export const COMMUNITY_ID = CID;
export const page = <T>(items: T[]) => ({
  pages: [{ items, nextCursor: null }],
  pageParams: [undefined],
});
