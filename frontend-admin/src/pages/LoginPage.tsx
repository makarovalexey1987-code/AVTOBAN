import { Navigate, useLocation } from 'react-router-dom';
import { useAuthContext } from '@/app/providers';
import { LoginForm } from '@/features/auth';
import { toRouterTo } from '@/shared/lib/routerPaths';

export function LoginPage() {
  const { isAuthenticated, isAdmin } = useAuthContext();
  const location = useLocation();

  if (isAuthenticated && isAdmin) {
    const fromPath = (location.state as { from?: { pathname: string } })?.from?.pathname;
    const to = fromPath ? toRouterTo(fromPath) : '/';
    return <Navigate to={to} replace />;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <LoginForm />
    </div>
  );
}
