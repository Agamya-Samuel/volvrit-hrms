import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;
    const role = token?.role;

    // If user is authenticated but has no role, redirect to login
    if (!role) {
      return NextResponse.redirect(new URL('/login', req.url));
    }

    // HR routes protection
    if (path.startsWith('/hr')) {
      if (role !== 'hr') {
        return NextResponse.redirect(new URL('/dashboard', req.url));
      }
    }

    // Employee routes protection
    if (path.startsWith('/dashboard') || path.startsWith('/history')) {
      if (role === 'hr' && !path.startsWith('/hr')) {
        // HR trying to access employee routes, redirect to HR dashboard
        return NextResponse.redirect(new URL('/hr/dashboard', req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: '/login',
    },
  }
);

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api/auth (NextAuth routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - login page
     */
    '/((?!api/auth|_next/static|_next/image|favicon.ico|login).*)',
  ],
};
