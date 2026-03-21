import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  AlertCircle,
  Bell,
  ClipboardList,
  BarChart3,
  Settings,
  ChevronLeft,
} from 'lucide-react';
import { cn } from '@/shared/lib/cn';

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Главная' },
  { to: '/objects', icon: Building2, label: 'Объекты' },
  { to: '/defects', icon: AlertCircle, label: 'Дефекты' },
  { to: '/inspections', icon: ClipboardList, label: 'Осмотры' },
  { to: '/notifications', icon: Bell, label: 'Уведомления' },
  { to: '/analytics', icon: BarChart3, label: 'Аналитика' },
];

const bottomNavItems = [{ to: '/settings', icon: Settings, label: 'Настройки' }];

export function Sidebar({ isCollapsed, onToggleCollapse }: SidebarProps) {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard' || location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-16 z-30 hidden h-[calc(100vh-4rem)] flex-col',
        'border-r border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/80 backdrop-blur',
        'transition-all duration-300 lg:flex',
        isCollapsed ? 'w-16' : 'w-64'
      )}
    >
      <nav className="flex-1 overflow-y-auto p-3">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-300',
                  isActive(item.to)
                    ? 'bg-[rgb(var(--color-accent))]/16 text-[rgb(var(--color-text))] shadow-glow'
                    : 'text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-surface-soft))] hover:text-[rgb(var(--color-text))]',
                  isCollapsed && 'justify-center px-2'
                )}
                title={isCollapsed ? item.label : undefined}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {!isCollapsed && <span>{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-[rgb(var(--color-border))] p-3">
        <ul className="space-y-1">
          {bottomNavItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-300',
                  isActive(item.to)
                    ? 'bg-[rgb(var(--color-accent))]/16 text-[rgb(var(--color-text))] shadow-glow'
                    : 'text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-surface-soft))] hover:text-[rgb(var(--color-text))]',
                  isCollapsed && 'justify-center px-2'
                )}
                title={isCollapsed ? item.label : undefined}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {!isCollapsed && <span>{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={onToggleCollapse}
          className={cn(
            'mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium',
            'text-[rgb(var(--color-text-secondary))] transition-colors',
            'hover:bg-[rgb(var(--color-surface-soft))] hover:text-[rgb(var(--color-text))]',
            isCollapsed && 'justify-center px-2'
          )}
          title={isCollapsed ? 'Развернуть' : 'Свернуть'}
        >
          <ChevronLeft
            className={cn('h-5 w-5 shrink-0 transition-transform', isCollapsed && 'rotate-180')}
          />
          {!isCollapsed && <span>Свернуть</span>}
        </button>
      </div>
    </aside>
  );
}
