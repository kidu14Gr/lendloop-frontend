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
