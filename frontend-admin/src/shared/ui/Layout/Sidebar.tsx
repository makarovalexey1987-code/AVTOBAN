import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  Calendar,
  BookOpen,
  Upload,
  Download,
  ChevronLeft,
} from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { toFullPathname } from '@/shared/lib/routerPaths';

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Главная' },
  { to: '/users', icon: Users, label: 'Пользователи' },
  { to: '/audit', icon: FileText, label: 'Журнал аудита' },
  { to: '/settings', icon: Settings, label: 'Настройки' },
  { to: '/deadlines', icon: Calendar, label: 'Сроки' },
  { to: '/dictionaries', icon: BookOpen, label: 'Справочники' },
  { to: '/import', icon: Upload, label: 'Импорт' },
  { to: '/export', icon: Download, label: 'Экспорт' },
];

export function Sidebar({ isCollapsed, onToggleCollapse }: SidebarProps) {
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
