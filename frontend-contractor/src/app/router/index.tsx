import { useRoutes } from 'react-router-dom';
import { routes } from './routes';

export function AppRouter() {
  const element = useRoutes(routes);
  return element;
}

export { routes } from './routes';
export { ProtectedRoute } from './ProtectedRoute';
