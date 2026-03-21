import { Link } from 'react-router-dom';
import { Menu, User, LogOut, ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { cn } from '@/shared/lib/cn';
import { useAuth } from '@/shared/hooks/useAuth';
import { NotificationBell } from '@/features/notifications';

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const { user, logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-40 flex h-16 items-center gap-4 border-b',
        'border-[rgb(var(--color-border))] bg-hero-gradient backdrop-blur',
        'px-4 lg:px-6'
      )}
    >
      <button
        type="button"
        onClick={onMenuClick}
        className={cn(
          'flex h-10 w-10 items-center justify-center rounded-xl lg:hidden',
          'text-[rgb(var(--color-text-secondary))] transition-colors',
          'hover:bg-[rgb(var(--color-surface))]/70 hover:text-[rgb(var(--color-text))]'
        )}
        aria-label="Открыть меню"
      >
        <Menu className="h-5 w-5" />
      </button>

      <Link to="/dashboard" className="flex items-center gap-3">
        <img src={`${import.meta.env.BASE_URL}logo-avtoban-white.svg`} alt="АВТОБАН" className="h-10 object-contain" />
      </Link>

      <div className="flex-1" />

      <div className="flex items-center gap-2">
        <NotificationBell />

        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className={cn(
              'flex items-center gap-2 rounded-xl px-3 py-2 transition-colors',
              'hover:bg-[rgb(var(--color-surface))]/70',
              isProfileOpen && 'bg-[rgb(var(--color-surface))]/80'
            )}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[rgb(var(--color-surface-soft))] text-[rgb(var(--color-text))]">
              <User className="h-4 w-4" />
            </div>
            <span className="hidden text-sm font-medium text-[rgb(var(--color-text))] md:block">
              {user?.fullName || 'Пользователь'}
            </span>
            <ChevronDown
              className={cn(
                'hidden h-4 w-4 text-[rgb(var(--color-text-secondary))] transition-transform md:block',
                isProfileOpen && 'rotate-180'
              )}
            />
          </button>

          {isProfileOpen && (
            <div
              className={cn(
                'absolute right-0 top-full z-50 mt-2 w-56',
                'rounded-2xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/95',
                'shadow-glass backdrop-blur'
              )}
            >
              <div className="border-b border-[rgb(var(--color-border))] px-4 py-3">
                <p className="text-sm font-medium text-[rgb(var(--color-text))]">
                  {user?.fullName}
                </p>
                <p className="text-xs text-[rgb(var(--color-text-secondary))]">{user?.email}</p>
              </div>
              <div className="p-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm',
                    'text-danger-600 transition-colors',
                    'hover:bg-danger-50 dark:hover:bg-danger-900/20'
                  )}
                >
                  <LogOut className="h-4 w-4" />
                  <span>Выйти</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
