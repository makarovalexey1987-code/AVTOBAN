import { useMemo } from 'react';
import { useAuthStore } from '@/app/store/authStore';
import type { UserRole } from '@/shared/types';

type Permission =
  | 'objects:read'
  | 'objects:create'
  | 'objects:update'
  | 'objects:delete'
  | 'defects:read'
  | 'defects:create'
  | 'defects:update'
  | 'defects:delete'
  | 'users:read'
  | 'users:create'
  | 'users:update'
  | 'users:delete';

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    'objects:read',
    'objects:create',
    'objects:update',
    'objects:delete',
    'defects:read',
    'defects:create',
    'defects:update',
    'defects:delete',
    'users:read',
    'users:create',
    'users:update',
    'users:delete',
  ],
  inspector: [
    'objects:read',
    'objects:create',
    'objects:update',
    'defects:read',
    'defects:create',
    'defects:update',
  ],
  viewer: ['objects:read', 'defects:read'],
};

export function usePermissions() {
  const { user } = useAuthStore();

  const permissions = useMemo(() => {
    if (!user) return [];
    return ROLE_PERMISSIONS[user.role] || [];
  }, [user]);

  const hasPermission = (permission: Permission): boolean => {
    return permissions.includes(permission);
  };

  const hasAnyPermission = (perms: Permission[]): boolean => {
    return perms.some((p) => permissions.includes(p));
  };

  const hasAllPermissions = (perms: Permission[]): boolean => {
    return perms.every((p) => permissions.includes(p));
  };

  const isAdmin = user?.role === 'admin';
  const isInspector = user?.role === 'inspector';
  const isViewer = user?.role === 'viewer';

  return {
    permissions,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isAdmin,
    isInspector,
    isViewer,
  };
}
