import { useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  X,
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  Calendar,
  BookOpen,
  Upload,
  Download,
} from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { toFullPathname, publicAssetUrl } from '@/shared/lib/routerPaths';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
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

export function MobileDrawer({ isOpen, onClose }: MobileDrawerProps) {
  const location = useLocation();
  const fullPath = toFullPathname(location.pathname);

  useEffect(() => {
    onClose();
  }, [fullPath, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const isActive = (to: string) => {
    if (to === '/') {
      return fullPath === '/admin' || fullPath === '/admin/';
    }
    const prefix = `/admin${to}`;
    return fullPath === prefix || fullPath.startsWith(`${prefix}/`);
  };

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-50 bg-black/50 transition-opacity lg:hidden',
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-full w-72 transform bg-[rgb(var(--color-bg))]',
          'shadow-xl transition-transform duration-300 lg:hidden',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[rgb(var(--color-border))] px-4">
          <div className="flex items-center gap-2">
            <img src={publicAssetUrl('logo-avtoban-white.svg')} alt="АВТОБАН" className="h-9 object-contain" />
            <span className="text-lg font-semibold text-[rgb(var(--color-text))]">Avtoban Admin</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-lg',
              'text-[rgb(var(--color-text-secondary))] transition-colors',
              'hover:bg-[rgb(var(--color-surface))] hover:text-[rgb(var(--color-text))]'
            )}
            aria-label="Закрыть меню"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="p-4">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive(item.to)
                      ? 'bg-[rgb(var(--color-accent))]/16 text-[rgb(var(--color-text))]'
                      : 'text-[rgb(var(--color-text-secondary))] hover:bg-[rgb(var(--color-surface))] hover:text-[rgb(var(--color-text))]'
                  )}
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}
