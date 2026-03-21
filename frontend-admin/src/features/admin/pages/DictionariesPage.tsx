import { useState } from 'react';
import { Layout } from '@/shared/ui';
import { cn } from '@/shared/lib/cn';
import { DictionaryEditor, StatusTransitionMatrix } from '../components';
import type { DictionaryType } from '../types';

const DICTIONARY_TABS: { type: DictionaryType | 'transitions'; label: string }[] = [
  { type: 'defect-categories', label: 'Категории дефектов' },
  { type: 'defect-statuses', label: 'Статусы дефектов' },
  { type: 'object-types', label: 'Типы объектов' },
  { type: 'inspection-types', label: 'Типы осмотров' },
  { type: 'criticality-levels', label: 'Уровни критичности' },
  { type: 'transitions', label: 'Переходы статусов' },
];

export function DictionariesPage() {
  const [activeTab, setActiveTab] = useState<DictionaryType | 'transitions'>('defect-categories');

  return (
    <Layout
      title="Справочники"
      breadcrumbs={[
        { label: 'Администрирование', href: '/' },
        { label: 'Справочники' },
      ]}
    >
      <div className="space-y-6">
        <div className="border-b border-[rgb(var(--color-border))]">
          <nav className="-mb-px flex gap-4 overflow-x-auto">
            {DICTIONARY_TABS.map((tab) => (
              <button
                key={tab.type}
                onClick={() => setActiveTab(tab.type)}
                className={cn(
                  'whitespace-nowrap border-b-2 px-1 py-3 text-sm font-medium transition-colors',
                  activeTab === tab.type
                    ? 'border-[rgb(var(--color-primary))] text-[rgb(var(--color-primary))]'
                    : 'border-transparent text-[rgb(var(--color-text-secondary))] hover:border-[rgb(var(--color-border))] hover:text-[rgb(var(--color-text))]'
                )}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] p-6">
          {activeTab === 'transitions' ? (
            <StatusTransitionMatrix />
          ) : (
            <DictionaryEditor
              type={activeTab}
              title={DICTIONARY_TABS.find((t) => t.type === activeTab)?.label || ''}
            />
          )}
        </div>
      </div>
    </Layout>
  );
}
