import { Component, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw, WifiOff } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/shared/lib/cn';

interface ErrorFallbackProps {
  error: Error;
  onRetry?: () => void;
  className?: string;
}

function isChunkLoadError(error: Error): boolean {
  return (
    error.message?.includes('Failed to fetch dynamically imported module') ||
    error.message?.includes('Loading chunk') ||
    error.name === 'ChunkLoadError'
  );
}

export function ErrorFallback({ error, onRetry, className }: ErrorFallbackProps) {
  const isNetworkError = isChunkLoadError(error);

  const handleRetry = () => {
    if (isNetworkError) {
      window.location.reload();
    } else {
      onRetry?.();
    }
  };

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center min-h-[200px] gap-4 p-6',
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-100 dark:bg-danger-900/30">
        {isNetworkError ? (
          <WifiOff className="h-6 w-6 text-danger-600 dark:text-danger-400" />
        ) : (
          <AlertTriangle className="h-6 w-6 text-danger-600 dark:text-danger-400" />
        )}
      </div>
      <div className="text-center">
        <h3 className="text-lg font-semibold text-[rgb(var(--color-text))]">
          {isNetworkError ? 'Ошибка загрузки' : 'Произошла ошибка'}
        </h3>
        <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))] max-w-md">
          {isNetworkError
            ? 'Не удалось загрузить страницу. Проверьте подключение к интернету.'
            : error.message || 'Произошла непредвиденная ошибка при загрузке страницы.'}
        </p>
      </div>
      <Button variant="primary" onClick={handleRetry}>
        <RefreshCw className="h-4 w-4 mr-2" />
        Повторить
      </Button>
    </div>
  );
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    this.props.onError?.(error, errorInfo);
  }

  handleRetry = (): void => {
    this.setState({ hasError: false, error: null });
  };

  render(): ReactNode {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <ErrorFallback
          error={this.state.error}
          onRetry={this.handleRetry}
        />
      );
    }

    return this.props.children;
  }
}
