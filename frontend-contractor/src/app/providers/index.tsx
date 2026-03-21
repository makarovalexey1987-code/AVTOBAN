import { type ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryProvider } from './QueryProvider';
import { AuthProvider } from './AuthProvider';
import { ThemeProvider } from './ThemeProvider';
import { ToastContainer } from '@/shared/ui';
import { useUIStore } from '@/app/store/uiStore';

interface ProvidersProps {
  children: ReactNode;
}

const BASENAME = '/contractor';

function ToastWrapper() {
  const { toasts, removeToast } = useUIStore();
  return <ToastContainer toasts={toasts} onClose={removeToast} />;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <BrowserRouter basename={BASENAME}>
      <QueryProvider>
        <ThemeProvider>
          <AuthProvider>
            {children}
            <ToastWrapper />
          </AuthProvider>
        </ThemeProvider>
      </QueryProvider>
    </BrowserRouter>
  );
}

export { AuthProvider, useAuthContext } from './AuthProvider';
export { QueryProvider } from './QueryProvider';
export { ThemeProvider } from './ThemeProvider';
