'use client';

import { useState } from 'react';
import Header from '@/components/layout/Header';
import Sidebar from '@/components/layout/Sidebar';
import { useSession } from 'next-auth/react';
import { useSidebarCollapse } from '@/hooks/useSidebarCollapse';
import { cn } from '@/lib/utils';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { status } = useSession();
  const { isCollapsed, toggleCollapse } = useSidebarCollapse();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Show loading while checking authentication
  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        title="HRMS - Employee Portal"
        isMobileMenuOpen={isMobileMenuOpen}
        onMenuClick={toggleMobileMenu}
        isSidebarCollapsed={isCollapsed}
      />
      <Sidebar
        userRole="employee"
        isOpen={isMobileMenuOpen}
        onClose={closeMobileMenu}
        isCollapsed={isCollapsed}
        onToggleCollapse={toggleCollapse}
      />
      <main
        className={cn(
          'flex-1 p-6 transition-all duration-300 mt-16',
          isCollapsed ? 'lg:ml-16' : 'lg:ml-64'
        )}
      >
        {children}
      </main>
    </div>
  );
}
