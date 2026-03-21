import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, AlertTriangle, Calendar, Bell } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { useTasksCount } from '@/features/dashboard';

interface NavItem {
  path: string;
  label: string;
  icon: typeof LayoutDashboard;
  showBadge?: boolean;
}

const navItems: NavItem[] = [
  { path: '/dashboard', label: 'Главная', icon: LayoutDashboard },
  { path: '/defects', label: 'Дефекты', icon: AlertTriangle, showBadge: true },
  { path: '/inspections', label: 'Осмотры', icon: Calendar },
  { path: '/notifications', label: 'Уведомления', icon: Bell },
];

export function MobileNav() {
  const location = useLocation();
  const { assigned, overdue } = useTasksCount();
  const badgeCount = assigned + overdue;

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard' || location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <nav
      className={cn(
        'fixed bottom-0 left-0 right-0 z-40 lg:hidden',
        'border-t border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/95 backdrop-blur',
        'bottom-nav-safe-area'
      )}
    >
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const active = isActive(item.path);
          const Icon = item.icon;
          const showBadge = item.showBadge && badgeCount > 0;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'relative flex flex-1 flex-col items-center justify-center gap-0.5 min-h-[56px] py-2 touch-manipulation transition-all duration-200',
                'active:bg-secondary-100 dark:active:bg-secondary-800/50',
                active
                  ? 'text-accent-500'
                  : 'text-[rgb(var(--color-text-secondary))] hover:text-[rgb(var(--color-text))]'
              )}
            >
              {active && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-8 bg-accent-500 rounded-full" />
              )}
              <span className="relative inline-flex">
                <Icon className={cn('h-6 w-6', active && 'scale-105')} />
                {showBadge && (
                  <span
                    className={cn(
                      'absolute -top-1.5 -right-1.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold text-white',
                      overdue > 0 ? 'bg-danger-500 animate-pulse' : 'bg-accent-500'
                    )}
                  >
                    {badgeCount > 99 ? '99+' : badgeCount}
                  </span>
                )}
              </span>
              <span className={cn('text-[10px] font-medium mt-0.5', active && 'font-semibold')}>
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
