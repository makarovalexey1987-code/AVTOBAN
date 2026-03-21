import { type ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ROUTER_BASENAME } from '@/shared/lib/routerPaths';
import { QueryProvider } from './QueryProvider';
import { AuthProvider } from './AuthProvider';
import { ThemeProvider } from './ThemeProvider';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <BrowserRouter basename={ROUTER_BASENAME}>
      <QueryProvider>
        <ThemeProvider>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </QueryProvider>
    </BrowserRouter>
  );
}

export { AuthProvider, useAuthContext } from './AuthProvider';
export { QueryProvider } from './QueryProvider';
export { ThemeProvider } from './ThemeProvider';
