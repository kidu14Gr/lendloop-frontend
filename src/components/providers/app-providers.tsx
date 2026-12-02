'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { useState } from 'react';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/lib/auth/auth-provider';
import { makeQueryClient } from '@/lib/query/query-client';

/** Client-side providers shared by every page. */
export function AppProviders({
  children,
  initialSignedIn,
}: {
  children: React.ReactNode;
  /** From the server: whether the browser had a session cookie (first paint). */
  initialSignedIn: boolean;
}) {
  const [queryClient] = useState(makeQueryClient);
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <QueryClientProvider client={queryClient}>
        <AuthProvider initialSignedIn={initialSignedIn}>
          {children}
        </AuthProvider>
        <Toaster richColors position="top-center" />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
