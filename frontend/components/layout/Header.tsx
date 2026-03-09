'use client';

import { signOut, useSession } from 'next-auth/react';
import { User, LogOut, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface HeaderProps {
  title?: string;
  isMobileMenuOpen?: boolean;
  onMenuClick?: () => void;
  isSidebarCollapsed?: boolean;
}

export default function Header({ title = 'HRMS', isMobileMenuOpen = false, onMenuClick, isSidebarCollapsed = false }: HeaderProps) {
  const { data: session } = useSession();
  const user = session?.user;

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' });
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-40 flex h-16 items-center justify-between border-b bg-background px-6 transition-all duration-300',
        isSidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
      )}
    >
      <div className="flex items-center gap-2">
        {/* Hamburger menu button - visible on mobile only */}
        {onMenuClick && (
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={onMenuClick}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </Button>
        )}
        <h1 className="text-xl font-semibold">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-medium">{user?.name}</p>
            <p className="text-xs text-muted-foreground">{user?.email}</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <User className="h-5 w-5" />
          </div>
        </div>

        <Badge variant={user?.role === 'hr' ? 'default' : 'secondary'} className="ml-2">
          {user?.role === 'hr' ? 'HR' : 'Employee'}
        </Badge>

        <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout">
          <LogOut className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
}
