import { useState, useCallback, useRef, type ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

interface Tab {
  id: string;
  label: ReactNode;
  content: ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  defaultTab?: string;
  onChange?: (tabId: string) => void;
  className?: string;
}

export function Tabs({ tabs, defaultTab, onChange, className }: TabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);

  const handleTabChange = useCallback(
    (tabId: string) => {
      setActiveTab(tabId);
      onChange?.(tabId);
    },
    [onChange]
  );

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback(() => {
    const diff = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;

    if (Math.abs(diff) < minSwipeDistance) return;

    const currentIndex = tabs.findIndex((tab) => tab.id === activeTab);

    if (diff > 0 && currentIndex < tabs.length - 1) {
      handleTabChange(tabs[currentIndex + 1].id);
    } else if (diff < 0 && currentIndex > 0) {
      handleTabChange(tabs[currentIndex - 1].id);
    }
  }, [activeTab, tabs, handleTabChange]);

  const activeIndex = tabs.findIndex((tab) => tab.id === activeTab);

  return (
    <div className={cn('w-full', className)}>
      <div className="relative mb-4">
        <div
          className={cn(
            'flex rounded-xl border border-[rgb(var(--color-border))]',
            'bg-[rgb(var(--color-surface))]/65 p-1'
          )}
          role="tablist"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`tabpanel-${tab.id}`}
              onClick={() => handleTabChange(tab.id)}
              className={cn(
                'relative z-10 flex-1 rounded-lg px-4 py-2 text-sm font-medium',
                'transition-colors duration-200',
                'focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[rgb(var(--color-accent))]/50',
                activeTab === tab.id
                  ? 'text-[rgb(var(--color-text))]'
                  : 'text-[rgb(var(--color-text-secondary))] hover:text-[rgb(var(--color-text))]'
              )}
            >
              {tab.label}
            </button>
          ))}
          <div
            className={cn(
              'absolute bottom-1 top-1 rounded-lg',
              'bg-[rgb(var(--color-accent))]/20 transition-all duration-300 ease-out'
            )}
            style={{
              width: `calc((100% - 8px) / ${tabs.length})`,
              left: `calc(4px + ${activeIndex} * (100% - 8px) / ${tabs.length})`,
            }}
          />
        </div>
      </div>

      <div
        ref={containerRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="overflow-hidden"
      >
        {tabs.map((tab) => (
          <div
            key={tab.id}
            id={`tabpanel-${tab.id}`}
            role="tabpanel"
            aria-labelledby={tab.id}
            hidden={activeTab !== tab.id}
            className={cn(
              'transition-opacity duration-200',
              activeTab === tab.id ? 'opacity-100' : 'opacity-0'
            )}
          >
            {tab.content}
          </div>
        ))}
      </div>
    </div>
  );
}
