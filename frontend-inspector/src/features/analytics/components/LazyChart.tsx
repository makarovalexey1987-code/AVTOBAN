import { useState, useEffect, useRef, type ReactNode, Suspense, lazy, type ComponentType } from 'react';
import { ChartSkeleton } from './ChartSkeleton';

interface LazyChartProps {
  children: ReactNode;
  height?: number | string;
  variant?: 'bar' | 'pie' | 'line' | 'default';
  className?: string;
  threshold?: number;
  rootMargin?: string;
}

export function LazyChart({
  children,
  height = 300,
  variant = 'default',
  className,
  threshold = 0.1,
  rootMargin = '100px',
}: LazyChartProps) {
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold, rootMargin }
    );

    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, [threshold, rootMargin]);

  return (
    <div ref={containerRef} className={className}>
      {isVisible ? (
        children
      ) : (
        <ChartSkeleton height={height} variant={variant} />
      )}
    </div>
  );
}

type ChartProps = Record<string, unknown>;

export function createLazyChart<T extends ChartProps>(
  importFn: () => Promise<{ default: ComponentType<T> } | { [key: string]: ComponentType<T> }>,
  componentName?: string
) {
  const LazyComponent = lazy(async () => {
    const module = await importFn();
    if ('default' in module) {
      return { default: module.default };
    }
    if (componentName && componentName in module) {
      return { default: module[componentName] as ComponentType<T> };
    }
    const firstExport = Object.values(module)[0];
    return { default: firstExport as ComponentType<T> };
  });

  return function LazyChartWrapper(props: T & { 
    skeletonHeight?: number | string;
    skeletonVariant?: 'bar' | 'pie' | 'line' | 'default';
  }) {
    const { skeletonHeight = 300, skeletonVariant = 'default', ...chartProps } = props;
    
    return (
      <Suspense
        fallback={<ChartSkeleton height={skeletonHeight} variant={skeletonVariant} />}
      >
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <LazyComponent {...(chartProps as any)} />
      </Suspense>
    );
  };
}
