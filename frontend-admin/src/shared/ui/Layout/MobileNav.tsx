import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, FileText, Settings } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { toFullPathname } from '@/shared/lib/routerPaths';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Главная' },
  { to: '/users', icon: Users, label: 'Пользователи' },
  { to: '/audit', icon: FileText, label: 'Аудит' },
  { to: '/settings', icon: Settings, label: 'Настройки' },
];

export function MobileNav() {
  const location = useLocation();
  const fullPath = toFullPathname(location.pathname);

  const isActive = (to: string) => {
    if (to === '/') {
      return fullPath === '/admin' || fullPath === '/admin/';
    }
    const prefix = `/admin${to}`;
    return fullPath === prefix || fullPath.startsWith(`${prefix}/`);
  };

  return (
    <nav
      className={cn(
        'fixed bottom-0 left-0 right-0 z-40 lg:hidden',
        'border-t border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))]',
        'safe-area-inset-bottom'
      )}
    >
      <ul className="flex items-center justify-around px-2 py-1">
        {navItems.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              className={cn(
                'flex flex-col items-center gap-0.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors',
                isActive(item.to)
                  ? 'text-primary-600 dark:text-primary-400'
                  : 'text-[rgb(var(--color-text-secondary))]'
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
