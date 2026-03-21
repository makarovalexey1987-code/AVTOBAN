import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageLayoutProps {
  children: ReactNode;
  title?: string;
  breadcrumbs?: BreadcrumbItem[];
}

export function PageLayout({ children, title, breadcrumbs }: PageLayoutProps) {
  return (
    <div className="space-y-6">
      {(title || breadcrumbs?.length) ? (
        <div className="space-y-2">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm">
              <Link
                to="/"
                className="text-[rgb(var(--color-text-secondary))] transition-colors hover:text-[rgb(var(--color-text))]"
              >
                <Home className="inline h-4 w-4" />
              </Link>
              {breadcrumbs.map((item, index) => (
                <span key={index} className="flex items-center gap-1">
                  <ChevronRight className="h-4 w-4 text-[rgb(var(--color-text-secondary))]" />
                  {item.href ? (
                    <Link
                      to={item.href}
                      className="text-[rgb(var(--color-text-secondary))] transition-colors hover:text-[rgb(var(--color-text))]"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span className="font-medium text-[rgb(var(--color-text))]">{item.label}</span>
                  )}
                </span>
              ))}
            </nav>
          )}
          {title && (
            <h1 className="text-2xl font-semibold tracking-tight text-[rgb(var(--color-text))]">
              {title}
            </h1>
          )}
        </div>
      ) : null}
      {children}
    </div>
  );
}
