import { MessagesShell } from '@/features/chat/components/messages-shell';

export default function MessagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MessagesShell>{children}</MessagesShell>;
}
