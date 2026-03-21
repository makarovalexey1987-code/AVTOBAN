import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { Button } from '@/shared/ui';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[rgb(var(--color-bg-secondary))] p-4">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-primary-600">404</h1>
        <h2 className="mt-4 text-2xl font-semibold text-[rgb(var(--color-text))]">
          Страница не найдена
        </h2>
        <p className="mt-2 text-[rgb(var(--color-text-secondary))]">
          Запрашиваемая страница не существует или была перемещена.
        </p>
        <Link to="/" className="mt-8 inline-block">
          <Button leftIcon={<Home className="h-4 w-4" />}>На главную</Button>
        </Link>
      </div>
    </div>
  );
}
