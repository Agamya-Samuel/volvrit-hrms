'use client';

import { SessionProvider } from 'next-auth/react';
import SessionSync from './SessionSync';
import { ToastProvider } from '@/app/contexts/ToastContext';
import Toaster from './Toaster';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ToastProvider>
        <SessionSync />
        {children}
        <Toaster />
      </ToastProvider>
    </SessionProvider>
  );
}
