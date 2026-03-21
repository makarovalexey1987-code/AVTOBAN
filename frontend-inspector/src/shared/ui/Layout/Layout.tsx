import { useState, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import { cn } from '@/shared/lib/cn';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { MobileDrawer } from './MobileDrawer';
import { Breadcrumbs } from './Breadcrumbs';

export function Layout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  const handleToggleSidebar = useCallback(() => {
    setIsSidebarCollapsed((prev) => !prev);
  }, []);

  const handleOpenMobileDrawer = useCallback(() => {
    setIsMobileDrawerOpen(true);
  }, []);

  const handleCloseMobileDrawer = useCallback(() => {
    setIsMobileDrawerOpen(false);
  }, []);

  return (
    <div className="min-h-screen bg-[rgb(var(--color-bg-secondary))]">
      <Header onMenuClick={handleOpenMobileDrawer} />

      <Sidebar isCollapsed={isSidebarCollapsed} onToggleCollapse={handleToggleSidebar} />

      <MobileDrawer isOpen={isMobileDrawerOpen} onClose={handleCloseMobileDrawer} />

      <main
        className={cn(
          'min-h-[calc(100vh-4rem)] transition-all duration-300',
          'pb-20 lg:pb-6',
          isSidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
        )}
      >
        <div className="mx-auto max-w-7xl px-4 py-6 lg:px-6">
          <Breadcrumbs />
          <Outlet />
        </div>
      </main>

      <MobileNav />
    </div>
  );
}
