import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { toFullPathname, toRouterTo } from '@/shared/lib/routerPaths';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

const routeLabels: Record<string, string> = {
  admin: 'Администрирование',
  dashboard: 'Главная',
  users: 'Пользователи',
  audit: 'Журнал аудита',
  settings: 'Настройки',
  deadlines: 'Сроки',
  dictionaries: 'Справочники',
  roles: 'Роли',
  import: 'Импорт',
  export: 'Экспорт',
  analytics: 'Аналитика',
  new: 'Создание',
  edit: 'Редактирование',
};

function getBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const segments = pathname.split('/').filter(Boolean);
  const breadcrumbs: BreadcrumbItem[] = [];

  let currentPath = '';

  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i];
    currentPath += `/${segment}`;

    const isLast = i === segments.length - 1;
    const isId = /^\d+$/.test(segment);

    if (isId) {
      continue;
    }

    const label = routeLabels[segment] || segment;

    breadcrumbs.push({
      label,
      path: isLast ? undefined : currentPath,
    });
  }

  return breadcrumbs;
}

export function Breadcrumbs() {
  const location = useLocation();
  const breadcrumbs = getBreadcrumbs(toFullPathname(location.pathname));

  if (breadcrumbs.length <= 1) {
    return null;
  }

  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol className="flex flex-wrap items-center gap-1 text-sm">
        <li>
          <Link
            to="/"
            className="flex items-center text-[rgb(var(--color-text-secondary))] transition-colors hover:text-[rgb(var(--color-text))]"
          >
            <Home className="h-4 w-4" />
          </Link>
        </li>

        {breadcrumbs.map((item, index) => (
          <li key={index} className="flex items-center gap-1">
            <ChevronRight className="h-4 w-4 text-[rgb(var(--color-text-secondary))]" />
            {item.path ? (
              <Link
                to={item.path}
                className={cn(
                  'text-[rgb(var(--color-text-secondary))] transition-colors',
                  'hover:text-[rgb(var(--color-text))]'
                )}
              >
                {item.label}
              </Link>
            ) : (
              <span className="font-medium text-[rgb(var(--color-text))]">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
