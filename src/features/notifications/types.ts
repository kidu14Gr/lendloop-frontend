export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  path: string;
  data: Record<string, string>;
  read: boolean;
  createdAt: string;
}

export type NotificationChannel = 'inApp' | 'push' | 'email';
export type ChannelFlags = Record<NotificationChannel, boolean>;

export type NotificationCategoryKey =
  | 'messages'
  | 'rentals'
  | 'reminders'
  | 'payments'
  | 'share'
  | 'community'
  | 'disputes'
  | 'membership'
  | 'moderation';

export interface NotificationPreferences {
  channels: ChannelFlags;
  categories: {
    key: NotificationCategoryKey;
    enabled: ChannelFlags;
    available: ChannelFlags;
  }[];
}

export interface PreferencesChange {
  channels?: Partial<ChannelFlags>;
  categories?: Partial<Record<NotificationCategoryKey, Partial<ChannelFlags>>>;
}
