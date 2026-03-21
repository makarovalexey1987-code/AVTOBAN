import { Navigate, useLocation } from 'react-router-dom';
import { useAuthContext } from '@/app/providers';
import type { ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated } = useAuthContext();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
