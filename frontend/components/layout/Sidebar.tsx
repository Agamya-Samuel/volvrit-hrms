'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Clock,
  History,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Building2,
} from 'lucide-react';

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: ('hr' | 'employee')[];
}

const navItems: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: ['employee'],
  },
  {
    title: 'History',
    href: '/history',
    icon: History,
    roles: ['employee'],
  },
  {
    title: 'Dashboard',
    href: '/hr/dashboard',
    icon: BarChart3,
    roles: ['hr'],
  },
  {
    title: 'Employees',
    href: '/hr/employees',
    icon: Users,
    roles: ['hr'],
  },
  {
    title: 'Attendance',
    href: '/hr/attendance',
    icon: Clock,
    roles: ['hr'],
  },
];

interface SidebarProps {
  userRole?: 'hr' | 'employee';
  isOpen?: boolean;
  onClose?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export default function Sidebar({ userRole = 'employee', isOpen = false, onClose, isCollapsed = false, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname();

  // Filter nav items based on user role
  const filteredNavItems = navItems.filter((item) =>
    item.roles.includes(userRole)
  );

  return (
    <>
      {/* Mobile overlay/backdrop */}
      <div
        className={cn(
          'fixed inset-0 z-30 bg-black/50 transition-opacity lg:hidden',
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-screen border-r bg-background transition-all duration-300 ease-in-out',
          // Width - collapsible
          isCollapsed ? 'w-16' : 'w-64',
          // Desktop: always visible
          'lg:translate-x-0',
          // Mobile: hidden by default, slides in when open
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo/Branding Section */}
        <div className="flex items-center gap-2 p-4 border-b">
          <Building2 className="h-6 w-6 text-primary flex-shrink-0" />
          {!isCollapsed && <span className="font-semibold text-lg">HRMS</span>}
        </div>

        <nav className="flex h-[calc(100vh-4rem)] flex-col space-y-1 overflow-y-auto p-4">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                  // Collapse adjustments
                  isCollapsed && 'justify-center px-2 gap-0'
                )}
                title={isCollapsed ? item.title : undefined}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {!isCollapsed && <span>{item.title}</span>}
              </Link>
            );
          })}

          {/* Collapse toggle button - desktop only */}
          {onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              className={cn(
                'hidden lg:flex items-center rounded-lg p-2 transition-colors mt-auto',
                'hover:bg-accent hover:text-accent-foreground',
                isCollapsed ? 'mx-auto' : 'w-full justify-start'
              )}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <>
                  <ChevronLeft className="h-4 w-4" />
                  <span className="ml-2 text-sm">Collapse</span>
                </>
              )}
            </button>
          )}
        </nav>
      </aside>
    </>
  );
}
