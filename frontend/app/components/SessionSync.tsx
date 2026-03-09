'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { setAuthToken, removeAuthToken } from '@/lib/api';

/**
 * Component to sync NextAuth session with localStorage
 * This enables the API client to access the JWT token
 */
export default function SessionSync() {
  const { data: session, status } = useSession();

  useEffect(() => {
    console.log('SessionSync - status:', status, 'has session:', !!session, 'has accessToken:', !!session?.accessToken);

    if (status === 'authenticated' && session?.accessToken) {
      console.log('SessionSync - Storing access token in localStorage');
      setAuthToken(session.accessToken);
    } else if (status === 'unauthenticated') {
      console.log('SessionSync - Clearing tokens from localStorage');
      removeAuthToken();
    }
  }, [session, status]);

  return null; // This component doesn't render anything
}
